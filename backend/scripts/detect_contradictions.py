"""Post-ingest pass: find where dated claims about the same concept contradict.

For every concept claimed about in 2+ videos, an OpenAI judge compares each
cross-video claim pair and MERGEs (later)-[:CONTRADICTS {summary}]->(earlier).
The graph finds the drama — nothing is hand-picked.

Run after ingest:  uv run python scripts/detect_contradictions.py
"""

from __future__ import annotations

import asyncio
import logging
import sys

from pydantic import BaseModel

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("contradictions")

sys.path.insert(0, ".")

from app.config import settings  # noqa: E402
from app.context_graph_client import connect_neo4j, close_neo4j, execute_cypher  # noqa: E402


JUDGE_SYSTEM = (
    "You compare two dated claims by the same speaker about the same concept, "
    "made in different talks. Decide whether the later claim contradicts or "
    "meaningfully shifts stance from the earlier one. Restating, elaborating, "
    "or refining the same position is NOT a contradiction. Genuine stance drift "
    "(optimistic -> skeptical, a changed prediction, a reversed opinion) IS. "
    "Summarize what changed in one sentence."
)

SHIFT_SYSTEM = (
    "You compare what one speaker said about a concept in an EARLIER talk vs a "
    "LATER talk. Each claim is listed with its id. Decide whether the speaker's "
    "overall position meaningfully shifted, drifted, or reversed between the two "
    "talks — a changed prediction, changed emphasis from optimism to skepticism "
    "(or back), a walked-back opinion, or a tension a debater could exploit. "
    "Consistent elaboration is NOT a shift. If shifted, pick the ONE claim id "
    "from each talk that best exemplifies the tension (ids must come verbatim "
    "from the lists), and summarize the shift in one punchy sentence."
)

# Judge calls cost time and money; cap pairs per concept so a chatty concept
# can't starve the rest of the corpus.
MAX_PAIRS_PER_CONCEPT = 10


CLUSTER_SYSTEM = (
    "You are given concept names extracted from different talks by one speaker. "
    "Group names that refer to the same or closely related idea (e.g. 'Language "
    "Model' and 'Large Language Model'; 'AGI' and 'Artificial General "
    "Intelligence'; 'Synthetic Intelligence' and 'AI Capability'). Return only "
    "groups of 2 or more names; leave unrelated names out. Every name in a group "
    "must appear verbatim in the input."
)


class Verdict(BaseModel):
    contradicts: bool
    summary: str


class ConceptGroups(BaseModel):
    groups: list[list[str]]


class ShiftVerdict(BaseModel):
    shifted: bool
    summary: str
    early_claim_id: str
    late_claim_id: str


def judge_shift(concept: str, early: list[dict], late: list[dict],
                early_date: str, late_date: str) -> ShiftVerdict:
    """Compare a speaker's aggregate position on a concept across two talks."""
    from openai import OpenAI

    def listing(claims):
        return "\n".join(
            f"- id={c['id']} [{c.get('stance')}] {c['text']}" for c in claims)

    client = OpenAI(api_key=settings.openai_api_key or None)
    response = client.responses.parse(
        model=settings.openai_extraction_model,
        reasoning={"effort": "medium"},
        input=[
            {"role": "system", "content": SHIFT_SYSTEM},
            {"role": "user", "content": (
                f"Concept: {concept}\n\n"
                f"EARLIER talk ({early_date or 'undated'}):\n{listing(early)}\n\n"
                f"LATER talk ({late_date or 'undated'}):\n{listing(late)}"
            )},
        ],
        text_format=ShiftVerdict,
    )
    if response.output_parsed is None:
        raise RuntimeError("OpenAI did not return a shift verdict.")
    return response.output_parsed


def cluster_concepts(names: list[str]) -> list[list[str]]:
    """Group concept names that mean the same thing across talks."""
    from openai import OpenAI

    client = OpenAI(api_key=settings.openai_api_key or None)
    response = client.responses.parse(
        model=settings.openai_extraction_model,
        reasoning={"effort": settings.openai_reasoning_effort},
        input=[
            {"role": "system", "content": CLUSTER_SYSTEM},
            {"role": "user", "content": "\n".join(sorted(names))},
        ],
        text_format=ConceptGroups,
    )
    if response.output_parsed is None:
        raise RuntimeError("OpenAI did not return concept groups.")
    valid = set(names)
    return [[n for n in g if n in valid] for g in response.output_parsed.groups]


def candidate_pairs(claims: list[dict], cap: int = MAX_PAIRS_PER_CONCEPT) -> list[tuple[dict, dict]]:
    """(earlier, later) claim pairs from different videos, capped."""
    pairs = []
    for i, a in enumerate(claims):
        for b in claims[i + 1:]:
            if a.get("video_id") == b.get("video_id"):
                continue
            early, late = sorted((a, b), key=lambda c: c.get("date") or "")
            pairs.append((early, late))
    return pairs[:cap]


def judge_pair(concept: str, early: dict, late: dict) -> Verdict:
    from openai import OpenAI

    client = OpenAI(api_key=settings.openai_api_key or None)
    response = client.responses.parse(
        model=settings.openai_extraction_model,
        reasoning={"effort": settings.openai_reasoning_effort},
        input=[
            {"role": "system", "content": JUDGE_SYSTEM},
            {"role": "user", "content": (
                f"Concept: {concept}\n\n"
                f"EARLIER claim ({early.get('date') or 'undated'}, stance={early.get('stance')}):\n"
                f"{early['text']}\n\n"
                f"LATER claim ({late.get('date') or 'undated'}, stance={late.get('stance')}):\n"
                f"{late['text']}"
            )},
        ],
        text_format=Verdict,
    )
    if response.output_parsed is None:
        raise RuntimeError("OpenAI did not return a verdict.")
    return response.output_parsed


async def main() -> None:
    await connect_neo4j()
    try:
        rows = await execute_cypher(
            """
            MATCH (cl:Claim)-[:ABOUT]->(e:Entity)
            RETURN e.name AS concept,
                   collect({id: cl.id, text: cl.text, stance: cl.stance,
                            date: cl.date, video_id: cl.video_id}) AS claims
            """,
            collect=False,
        )
        by_name = {row["concept"]: row["claims"] for row in rows}

        # Exact-name groups plus LLM-clustered near-synonyms ("Language Model" /
        # "Large Language Model") — cross-video drift rarely reuses exact names.
        groups: list[tuple[str, list[str]]] = [(name, [name]) for name in by_name]
        try:
            for cluster in cluster_concepts(list(by_name)):
                if len(cluster) >= 2:
                    groups.append((" / ".join(cluster), cluster))
        except Exception as e:
            log.warning("concept clustering failed, exact names only: %s", e)

        found = 0
        judged: set[frozenset] = set()
        for label, names in groups:
            claims = [c for n in names for c in by_name.get(n, [])]
            by_video: dict[str, list[dict]] = {}
            for c in claims:
                by_video.setdefault(c.get("video_id"), []).append(c)
            if len(by_video) < 2:
                continue
            # Compare aggregate per-talk positions, earliest vs each later talk.
            vids = sorted(by_video, key=lambda v: by_video[v][0].get("date") or "")
            for i, va in enumerate(vids):
                for vb in vids[i + 1:]:
                    key = frozenset(c["id"] for c in by_video[va] + by_video[vb])
                    if key in judged:
                        continue
                    judged.add(key)
                    ea, la = by_video[va], by_video[vb]
                    try:
                        verdict = await asyncio.to_thread(
                            judge_shift, label, ea, la,
                            ea[0].get("date"), la[0].get("date"))
                    except Exception as e:
                        log.warning("judge failed for '%s': %s", label, e)
                        continue
                    valid_ids = {c["id"] for c in ea} | {c["id"] for c in la}
                    if (not verdict.shifted
                            or verdict.early_claim_id not in valid_ids
                            or verdict.late_claim_id not in valid_ids
                            or verdict.early_claim_id == verdict.late_claim_id):
                        continue
                    await execute_cypher(
                        """
                        MATCH (a:Claim {id: $late}), (b:Claim {id: $early})
                        MERGE (a)-[r:CONTRADICTS]->(b)
                        SET r.summary = $summary, r.concept = $concept
                        """,
                        {"late": verdict.late_claim_id,
                         "early": verdict.early_claim_id,
                         "summary": verdict.summary, "concept": label},
                        collect=False,
                    )
                    found += 1
                    log.info("CONTRADICTS on '%s': %s", label, verdict.summary)
        log.info("Done — %d contradiction edge(s) written.", found)
    finally:
        await close_neo4j()


if __name__ == "__main__":
    asyncio.run(main())
