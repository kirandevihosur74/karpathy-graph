# Karpathy Context Graph

**He disagrees with himself. The graph has receipts.**

Years of Andrej Karpathy's talks, read frame by frame and connected into one
knowledge graph. Every claim is dated, and every answer is backed by the exact
clip where he said it.

Built in one day for the "Hack the Video Agent Context Graph" hackathon with
TwelveLabs, OpenAI, Neo4j, and Strands Agents.

## The problem

Video is where ideas go to hide. Karpathy has given about a hundred hours of
talks. Nobody has watched them all, and the interesting questions never live
in one video. How did his thinking on agents change? Where does 2025-him push
back on 2023-him? Search finds keywords. It never finds a change of mind.

**Before:** hours of footage nobody watches, answers scattered across years,
quotes traveling without their date or context.

**After:** every claim extracted, dated, and linked to its exact clip. One
question reaches every talk at once. Contradictions surface themselves as
graph edges. Every answer plays the receipt.

## System architecture

Three systems, one memory:

| Stage | Tool | What it does |
|---|---|---|
| Video ingestion | **TwelveLabs** | Marengo indexes every clip for multimodal search; Pegasus reads it like a viewer: what is shown, said, and written on screen, all time-coded |
| AI extraction | **OpenAI** | Structured outputs turn each segment into typed data: claims with stance and date, concepts, analogies, evolution links. A judge model compares positions across talks |
| Knowledge graph | **Neo4j + Strands** | Neo4j merges the same idea across videos into one node and stores CONTRADICTS edges where his stance drifted. A Strands agent turns questions into Cypher and answers into clips |

## How it works

1. **Ingest** — each talk is uploaded and indexed; audio, visuals, and on-screen text become machine-readable
2. **Segment** — the video is cut into time-coded moments with summaries, transcripts, and embeddings
3. **Extract** — every opinion and prediction becomes a dated Claim node, alongside concepts and analogies
4. **Merge** — the same idea in two talks collapses into one node
5. **Judge** — the system compares what he said about each concept over the years and writes CONTRADICTS edges where the stance shifted. Nothing is hand-picked
6. **Answer** — ask anything; the agent queries the graph and replies with the claim, the date, and the exact clip

The result on this corpus: 4 talks (2022 to 2025), 170 dated claims, and 5
contradictions found fully automatically, including Karpathy's June 2025
"agentic workflows started to actually work" versus his October 2025 "agents
cannot function as interns, this is the decade of agents."

## Running it

Prereqs: Python 3.10 to 3.13, Node 18+, Docker, ffmpeg, and API keys for
TwelveLabs and OpenAI.

```bash
# 1. Configure
cp .env.example .env        # fill in TWELVE_LABS_API_KEY, OPENAI_API_KEY

# 2. Neo4j
docker run -d --name neo4j -p7474:7474 -p7687:7687 -e NEO4J_AUTH=neo4j/password neo4j

# 3. Backend
cd backend
python3.13 -m venv .venv && .venv/bin/pip install -e .

# 4. Ingest videos (drop .mp4 files into data/videos/ first)
.venv/bin/python scripts/ingest.py                    # via TwelveLabs
.venv/bin/python scripts/ingest_openai.py FILE.mp4    # fallback: Whisper-only perception
.venv/bin/python scripts/detect_contradictions.py     # the contradiction pass

# 5. Run
.venv/bin/python -m uvicorn app.main:app --port 8000
cd ../frontend && npm install && npm run dev          # landing at /, app at /app
```

## Beyond Karpathy

Any video library could work this way: research archives, journalism,
compliance and media monitoring, lecture and training libraries. The corpus is
a config choice; the pipeline does not change.
