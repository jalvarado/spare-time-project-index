# Retrieval benchmark: BM25 vs dense vs hybrid

- **id:** `search` · **spec:** 1.2
- **Area:** ML engineering · **Level:** Intermediate · **Time:** 2 weekends · **Cost:** $0
- **Technologies:** BEIR, sentence-transformers, Tantivy / Elasticsearch, Cross-encoder rerankers, Jupyter

Score several retrieval setups on public BEIR datasets and your own notes, then pick one with evidence.

## Why

Retrieval quality decides most RAG quality, and the choice between keyword, dense and hybrid search is usually made by habit. Running a proper benchmark teaches information-retrieval metrics and how to choose with evidence.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. Evaluate BM25, two dense embedding models, hybrid fusion and a cross-encoder reranker on 2–3 BEIR datasets (needs a real run)

- **Evidence:** scripts/run_bench.py; results/bench/DATE-DATASET.csv with one row per method
- **Partial:** Some methods missing
- **Met:** All five methods on two or more BEIR datasets
- **Exceeded:** Three datasets plus a late-interaction model such as ColBERT

### G2. Report recall@10, nDCG@10 and MRR, plus latency and index size (needs a real run)

- **Evidence:** results/bench/ files with recall@10, nDCG@10, MRR, p50 latency and index size columns
- **Partial:** Quality metrics only
- **Met:** Every row has all quality and cost columns
- **Exceeded:** p95 latency and CPU vs GPU timings too

### G3. Repeat on a small labelled set built from your own notes (needs a real run)

- **Evidence:** eval/own_qrels.tsv with 50+ query–document pairs; results/bench/DATE-own.csv
- **Partial:** Fewer than 50 pairs
- **Met:** 50+ labelled pairs, all methods scored
- **Exceeded:** A second labelling pass with agreement measured

### G4. Write a one-page recommendation for your RAG project

- **Evidence:** docs/recommendation.md (one page) citing the results
- **Partial:** Draft without numbers
- **Met:** Recommendation with numbers and trade-offs
- **Exceeded:** Adopted in the RAG project, with a link to that change

## Learning goals

- IR metrics: recall@k, nDCG, MRR
- Embedding model trade-offs (size, latency, quality)
- Reranking and query rewriting

## Milestones

### M1. Set up

Download SciFact and FiQA (small BEIR datasets) and write the evaluation loop.

**Finished when:** scripts/run_bench.py loads and scores SciFact end to end, writing results/bench/DATE-scifact.csv.

### M2. Baselines

BM25 and one small embedding model; check your numbers roughly match published ones.

**Finished when:** results/bench/ has BM25 and one dense model, with a note comparing BM25 with the published figure.

### M3. Variants

A larger embedding model, reciprocal rank fusion of BM25 and dense, and a cross-encoder reranker on the top 50.

**Finished when:** results/bench/ has every variant scored by the same harness.

### M4. Your data

Label 50 query–document pairs from your notes and re-run.

**Finished when:** eval/own_qrels.tsv has 50+ pairs, and results/bench/DATE-own.csv scores every method.

### M5. Write up

A results table, cost and latency, and what you'll use in the RAG project.

**Finished when:** docs/recommendation.md (one page) cites the results files.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js search ../search-project
cd ../search-project && git init
```

1. Install the libraries.

```
uv init
uv add beir sentence-transformers bm25s ranx
```

2. Download a dataset with BEIR's helper and load it.

```
from beir import util
from beir.datasets.data_loader import GenericDataLoader

url = "https://public.ukp.informatik.tu-darmstadt.de/thakur/BEIR/datasets/scifact.zip"
path = util.download_and_unzip(url, "datasets")
corpus, queries, qrels = GenericDataLoader(path).load(split="test")
```

3. Score any retriever with ranx; a run is a dict of query id to {doc id: score}.

```
from ranx import Qrels, Run, evaluate
print(evaluate(Qrels(qrels), Run(run), ["recall@10", "ndcg@10", "mrr"]))
```

4. Fuse BM25 and dense runs with ranx.fuse(method="rrf") and compare.

**Stretch:** Fine-tune an embedding model on your domain and re-run the benchmark.

## Done when

- **D1.** Your BM25 baseline is close to published numbers, so your harness is trustworthy _(needs a real run)_  
  _Evidence:_ Results file where BM25 nDCG@10 is within about 3 points of a published BM25 figure for the dataset (Pyserini's BEIR results or the BEIR paper), naming the source
- **D2.** You know how many points hybrid and reranking add, and at what latency _(needs a real run)_  
  _Evidence:_ Table of deltas and latencies in docs/recommendation.md
- **D3.** The RAG project uses the winner  
  _Evidence:_ Link to the RAG project's docs/stack.md entry or commit (not applicable until the RAG project exists)

## Pitfalls and misconceptions

- **Self-matches inflating scores.** Symptom in code: On datasets like ArguAna or Quora, query ids that also appear as document ids aren't excluded (ignore_identical_ids)
- **Reranking too few candidates.** Symptom in code: Reranker applied only to the first stage's top 10, so recall@10 can't change; gains show only in nDCG and MRR
- **Cold-start latency in timings.** Symptom in code: First run includes model download or cold caches
- **Untuned BM25 tokenization.** Symptom in code: No lowercasing or stemming; BM25 far below published numbers

## Check your understanding

1. What does nDCG reward that recall@10 doesn't?
2. Why does reciprocal rank fusion work without calibrated scores?
3. When is a cross-encoder reranker too expensive?
4. Why might BEIR results not transfer to your own notes?

## Reading

### Start here

- [Introduction to Information Retrieval (Manning et al.)](https://nlp.stanford.edu/IR-book/): Free textbook; chapters 6 and 8 cover scoring and evaluation. _Covers: M1, metrics, scoring_
- [BEIR paper (Thakur et al., 2021)](https://arxiv.org/abs/2104.08663): Why zero-shot retrieval is hard and how to measure it. _Covers: M1, M2, benchmark design_

### Go deeper

- [Reciprocal Rank Fusion (Cormack et al., 2009)](https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf): The fusion method used for hybrid search. _Covers: M3, rank fusion_
- [ColBERT (Khattab and Zaharia, 2020)](https://arxiv.org/abs/2004.12832): Late interaction: between bi-encoders and cross-encoders. _Covers: M3, late interaction_
- [MTEB leaderboard](https://huggingface.co/spaces/mteb/leaderboard): Retrieval scores for current embedding models. _Covers: M3, model choice_

### Tools and docs

- [Tantivy](https://github.com/quickwit-oss/tantivy): Fast BM25 engine (the card's Tantivy option). _Covers: M2, BM25 engine_
- [BEIR](https://github.com/beir-cellar/beir): Datasets and loaders. _Covers: M1, data loading_
- [bm25s](https://github.com/xhluca/bm25s): Fast BM25 in Python. _Covers: M2, BM25_
- [ranx](https://github.com/AmenRa/ranx): IR metrics and rank fusion. _Covers: M1, M3, metrics, fusion_
- [Sentence Transformers](https://sbert.net): Bi-encoders and cross-encoder rerankers. _Covers: M3, dense retrieval, reranking_

Learning path: AI engineer (previous: rag, next: evals).

Repo conventions: see conventions.md.
