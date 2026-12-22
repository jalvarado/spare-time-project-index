# Private RAG over your own notes

- **id:** `rag` · **spec:** 1.2
- **Area:** AI & LLM apps · **Level:** Starter · **Time:** 2–3 weekends · **Cost:** $0 local
- **Technologies:** Ollama, Qwen / Llama, LanceDB, pgvector, FastAPI, BM25

Index your Markdown notes, PDFs and bookmarks, then ask questions with cited answers, all running locally.

## Why

Retrieval-augmented generation is the most common pattern in production LLM work, and building it over your own notes means you can judge answer quality yourself instead of trusting a benchmark. Doing it locally forces you to understand every moving part.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. Ingest Markdown and PDF notes into a vector store with metadata (path, heading, date) (needs a real run)

- **Evidence:** scripts/ingest.py; tests/test_ingest.py asserting metadata fields; results/ingest/DATE-stats.json (files, chunks, skipped, by type)
- **Partial:** Markdown only, or chunks missing path, heading or date
- **Met:** Markdown and PDF ingested; every chunk has path, heading and date, asserted by a test
- **Exceeded:** Also handles renames and deletes, and records per-file ingest errors

### G2. Answer questions with inline citations that link back to the source chunk (needs a real run)

- **Evidence:** Answer prompt in code; tests/test_citations.py; results/answers/DATE-sample.jsonl (question, answer, cited chunk ids)
- **Partial:** Citations appear but aren't checked against the retrieved chunks
- **Met:** At least 95% of sampled answers cite only retrieved chunks, enforced by a test
- **Exceeded:** Answers decline when no chunk supports them, with a test for that case

### G3. Compare at least two chunking strategies and two embedding models on 20+ hand-written questions (needs a real run)

- **Evidence:** eval/questions.csv (question, expected_file); scripts/eval_retrieval.py; results/retrieval/DATE-grid.csv, one row per chunker × embedding model
- **Partial:** Fewer than 20 questions, or only one factor varied
- **Met:** 20+ questions; 2 chunkers × 2 embedding models, hit@5 per configuration
- **Exceeded:** 50+ questions, MRR as well, and a written failure analysis in README Results

### G4. Add hybrid search (BM25 + vectors) and show where it beats vectors alone (needs a real run)

- **Evidence:** Hybrid retriever code; results/retrieval/DATE-hybrid.csv; README Results
- **Partial:** Hybrid search built but not compared
- **Met:** Hybrid vs dense on the same questions, with the queries hybrid wins listed
- **Exceeded:** Fusion tuned (RRF k or weights) and a reranker compared as well

## Learning goals

- Chunking strategies and their effect on recall
- Embedding models and hybrid (keyword + vector) search
- Citations and answer grounding

## Milestones

### M1. Ingest

Walk a folder, extract text, split by heading, embed and store in LanceDB with metadata.

**Finished when:** scripts/ingest.py builds the table, and its row counts and metadata match results/ingest/DATE-stats.json.

### M2. Retrieve and answer

Top-k retrieval, a prompt that requires citations, a FastAPI endpoint and a tiny web or CLI front end.

**Finished when:** A question returns an answer with citations, and tests/test_citations.py passes.

### M3. Measure

Write 20–30 questions with known source files. Score retrieval hit rate and answer faithfulness by hand.

**Finished when:** eval/questions.csv has 20+ labelled rows, and results/retrieval/ holds a baseline hit rate.

### M4. Improve

Try heading-aware chunking, contextual chunk headers, hybrid search and a reranker. Keep a results table.

**Finished when:** results/retrieval/ holds at least two improvements next to the baseline, and docs/stack.md records the winner.

### M5. Keep it fresh

Incremental re-indexing on file change, deletes handled, a re-embed command when you switch models.

**Finished when:** results/ingest/DATE-incremental.json shows editing one note re-indexes only that note, in under 10% of the full rebuild time.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js rag ../rag-project
cd ../rag-project && git init
```

1. Install Ollama, then pull a chat model and an embedding model. Model names here are examples; any current 7–9B instruct model from the Ollama library works.

```
ollama pull llama3.1:8b
ollama pull nomic-embed-text
```

2. Create the project with uv (or plain pip and a venv).

```
uv init
uv add lancedb ollama pyarrow fastapi uvicorn pypdf
```

3. Embed and store a first batch of chunks.

```
import lancedb, ollama, pathlib

db = lancedb.connect("./index")
rows = []
for p in pathlib.Path("~/notes").expanduser().rglob("*.md"):
    for i, chunk in enumerate(p.read_text().split("\n## ")):
        vec = ollama.embed(model="nomic-embed-text", input=chunk)["embeddings"][0]
        rows.append({"vector": vec, "text": chunk, "path": str(p), "part": i})
tbl = db.create_table("notes", data=rows, mode="overwrite")
```

4. Query it and ask the model to answer only from the retrieved chunks.

```
q = "What did I decide about the home server?"
qv = ollama.embed(model="nomic-embed-text", input=q)["embeddings"][0]
hits = tbl.search(qv).limit(5).to_list()
ctx = "\n\n".join(f"[{i}] ({h['path']}) {h['text']}" for i, h in enumerate(hits))
msg = f"Answer using only the sources below and cite them like [0].\n\n{ctx}\n\nQuestion: {q}"
print(ollama.chat(model="llama3.1:8b", messages=[{"role": "user", "content": msg}])["message"]["content"])
```

5. Before improving anything, write questions.csv with question, expected_file. Every later change is judged against it.

**Stretch:** Add a reranker and measure the change with the eval harness project.

## Done when

- **D1.** You can ask 20+ questions (30 recommended) and see a hit-rate number for each configuration _(needs a real run)_  
  _Evidence:_ results/retrieval/ grid with 20+ questions (30 recommended) and a hit rate per configuration; its command in results/README.md
- **D2.** Every answer cites a file you can open _(needs a real run)_  
  _Evidence:_ tests/test_citations.py passing; results/answers/ sample where every citation resolves to a file path
- **D3.** Re-indexing after editing a note takes seconds, not a full rebuild _(needs a real run)_  
  _Evidence:_ results/ingest/DATE-incremental.json showing a one-note re-index in under 10% of the full rebuild time; change detection (hash or mtime) in the ingest code

## Pitfalls and misconceptions

- **Chunks longer than the embedding model's context window.** Symptom in code: No length check before embed calls; long chunks silently truncated and ranking poorly
- **Writing evaluation questions while looking at the chunks.** Symptom in code: questions.csv phrased word for word like the notes; hit rates near 100%
- **Trusting citations the model produces.** Symptom in code: Answer citation ids never checked against the retrieved set
- **Mixing vectors from two embedding models.** Symptom in code: One table name for every model, no model name in metadata, re-embedding in place
- **Treating similarity scores as confidence.** Symptom in code: Hard-coded cut-offs like score > 0.8 deciding when to answer

## Check your understanding

1. Why does hybrid search help on queries with names, codes or rare words?
2. Hit@5 went up but answers didn't improve. What could explain that, and what would you measure next?
3. What has to happen to the index when you change embedding model, and why?
4. How does chunk size trade recall against answer precision?

## Reading

### Start here

- [Retrieval-Augmented Generation (Lewis et al., 2020)](https://arxiv.org/abs/2005.11401): The original paper; read the intro and method. _Covers: M2, RAG architecture_
- [Introducing Contextual Retrieval (Anthropic)](https://www.anthropic.com/news/contextual-retrieval): Chunk context, hybrid search and reranking with measured gains. _Covers: M4, contextual chunks, hybrid search, reranking_
- [Chunking strategies for LLM applications (Pinecone)](https://www.pinecone.io/learn/chunking-strategies/): Practical overview of chunk sizes and methods. _Covers: M1, M4, chunking_

### Go deeper

- [Reciprocal Rank Fusion (Cormack et al., 2009)](https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf): The standard way to merge BM25 and vector results. _Covers: M4, rank fusion_
- [DeepEval RAG metrics](https://github.com/confident-ai/deepeval): Faithfulness and contextual recall for the Measure milestone. _Covers: M3, faithfulness, retrieval metrics_
- [MTEB embedding leaderboard](https://huggingface.co/spaces/mteb/leaderboard): Pick embedding models by task, size and language. _Covers: M4, embedding choice_
- [Sentence Transformers documentation](https://sbert.net): Embeddings, cross-encoders and fine-tuning. _Covers: M4, embeddings, rerankers_

### Tools and docs

- [FastAPI](https://fastapi.tiangolo.com): The API layer in milestone 2. _Covers: M2, API_
- [nomic-embed-text on Ollama](https://ollama.com/library/nomic-embed-text): Embedding model card and context length. _Covers: M1, embedding model, context length_
- [Ollama](https://github.com/ollama/ollama): Running models locally; API reference in docs/. _Covers: M1, M2, local models_
- [LanceDB](https://github.com/lancedb/lancedb): Embedded vector database with full-text search. _Covers: M1, M4, vector store, full-text search_
- [pgvector](https://github.com/pgvector/pgvector): Alternative: vectors inside Postgres. _Covers: M1, vector store alternative_

Learning path: AI engineer (previous: none, next: search).

Repo conventions: see conventions.md.
