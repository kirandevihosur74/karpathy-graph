"""Fallback ingest: OpenAI-only perception (no Pegasus quota needed).

ffmpeg extracts audio -> Whisper transcribes with timestamps -> the transcript
stands in for the Pegasus analysis -> same OpenAI structuring, Marengo text
embedding (still available on the free plan), and Neo4j write as ingest.py.
No TwelveLabs video indexing, so no HLS playback URL and no on-screen text —
re-ingest through ingest.py when video quota is available again.

Run:  uv run python scripts/ingest_openai.py FILE.mp4 [FILE2.mp4 ...]
"""

from __future__ import annotations

import asyncio
import logging
import subprocess
import sys
import tempfile
from pathlib import Path

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("ingest_openai")

sys.path.insert(0, ".")
sys.path.insert(0, "scripts")

from app.config import settings  # noqa: E402
from app.context_graph_client import connect_neo4j, close_neo4j  # noqa: E402
from app.vector_client import ensure_segment_vector_index  # noqa: E402
from app import twelvelabs_client as tl  # noqa: E402
from ingest import (  # noqa: E402
    VIDEO_DATES, apply_schema, structure_with_openai, write_video,
)


def extract_audio(video_path: str) -> str:
    """Extract mono 32kbps mp3 (keeps 60-min talks under Whisper's 25MB cap)."""
    out = tempfile.NamedTemporaryFile(suffix=".mp3", delete=False).name
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", video_path,
         "-vn", "-ac", "1", "-b:a", "32k", out],
        check=True,
    )
    return out


def transcribe(audio_path: str) -> str:
    """Whisper transcript as time-coded text, shaped like a Pegasus analysis."""
    from openai import OpenAI

    client = OpenAI(api_key=settings.openai_api_key or None)
    with open(audio_path, "rb") as fh:
        resp = client.audio.transcriptions.create(
            model="whisper-1", file=fh, response_format="verbose_json",
        )
    lines = []
    for seg in resp.segments or []:
        lines.append(f"[{int(seg.start)}s - {int(seg.end)}s] {seg.text.strip()}")
    if not lines:
        return resp.text
    return "Spoken transcript with timestamps:\n" + "\n".join(lines)


async def ingest_file(source: str) -> int:
    title = Path(source).stem
    log.info("Extracting audio from %s ...", source)
    audio = extract_audio(source)
    log.info("Transcribing with Whisper ...")
    transcript = transcribe(audio)

    cache = Path(__file__).resolve().parents[2] / "data" / "analysis"
    cache.mkdir(parents=True, exist_ok=True)
    (cache / f"{title}.txt").write_text(transcript)

    structured = structure_with_openai(transcript)
    segments = structured.get("segments", [])
    n_claims = sum(len(s.get("claims", [])) for s in segments)
    log.info("Structured into %d segments (%d claims). Embedding ...", len(segments), n_claims)

    dim = 0
    for s in segments:
        basis = " ".join(filter(None, [s.get("summary"), s.get("transcript")]))
        try:
            vec = tl.embed_text(basis or s.get("summary", ""))
            s["embedding"] = vec
            dim = dim or len(vec)
        except Exception as e:
            log.warning("  embed failed for a segment: %s", e)
            s["embedding"] = None

    video = {
        "id": f"local-{title}",
        "title": title,
        "url": f"http://localhost:{settings.backend_port}/videos/{Path(source).name}",
        "duration_sec": None,
        "summary": structured.get("video_summary", ""),
        "tl_index_id": None,
        "date": VIDEO_DATES.get(title),
    }
    if not video["date"]:
        log.warning("No date for '%s' — add it to VIDEO_DATES", title)
    await write_video(video, segments, structured.get("concept_evolution", []))
    log.info("Wrote video '%s' (%d segments) to Neo4j", title, len(segments))
    return dim


async def main() -> None:
    sources = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not sources:
        log.error("Usage: ingest_openai.py FILE.mp4 [FILE2.mp4 ...]")
        return
    await connect_neo4j()
    try:
        await apply_schema()
        dim = 0
        for src in sources:
            try:
                d = await ingest_file(src)
                dim = dim or d
            except Exception as e:
                log.exception("Failed to ingest %s: %s", src, e)
        if dim:
            await ensure_segment_vector_index(dim)
            log.info("Vector index ready (dim=%d)", dim)
    finally:
        await close_neo4j()


if __name__ == "__main__":
    asyncio.run(main())
