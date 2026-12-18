// Evaluation data: ML engineering. Same shape as evals-ai.js.
window.E = window.E || {};
Object.assign(window.E, {

lora: {
 g: [
  ["dataset/README.md dataset card (counts, sources, dedup method); split script; dataset/train.jsonl and dataset/test.jsonl if under about 10 MB, otherwise hashes in data/MANIFEST.md", "Under 1,000 examples, or split done after augmentation", "1,000–5,000 deduplicated examples with a fixed held-out test set", "Near-duplicate check across splits and a documented label-quality audit"],
  ["results/baselines/DATE.csv and results/tuned/DATE.csv from the same scoring script", "Only one baseline", "Small prompted, large prompted and tuned models scored on the same test set", "Several seeds or confidence intervals"],
  ["Modelfile; results/runs/DATE-ollama.log of the tuned model answering", "GGUF exported but never loaded", "Ollama serves the tuned model, scoring within 2 points of the pre-export model", "Two or more quantization levels compared"],
  ["README Results table with accuracy, p50 latency and cost per 1,000 calls, each linked to its results file", "Accuracy only", "All three measures for every model", "Break-even analysis that includes training cost"]
 ],
 d: [
  "Leakage check output in results/ showing zero overlap between train and test hashes",
  "README Results verdict sentence, linked to results/baselines/ and results/tuned/",
  "results/runs/DATE-ollama.log"
 ],
 m: [
  "docs/adr/0001 states the task and its success metric.",
  "dataset/ holds train and test files with the dataset card (or, for sets over about 10 MB, data/MANIFEST.md lists them with hashes).",
  "results/baselines/DATE.csv scores the small and large prompted models with the shared scoring script.",
  "The training config and results/runs/DATE-train-loss.csv are committed, and PROGRESS.md records when the GPU was shut down.",
  "results/tuned/DATE.csv and results/runs/DATE-ollama.log exist, and README Results has the comparison table."
 ],
 r: ["G2", "G3", "G4", "D2", "D3"],
 t: {
  "https://magazine.sebastianraschka.com/p/practical-tips-for-finetuning-llms": ["M4", "hyperparameters"],
  "https://docs.unsloth.ai": ["M4", "M5", "training", "GGUF export"],
  "https://arxiv.org/abs/2106.09685": ["M4", "LoRA method"],
  "https://arxiv.org/abs/2305.14314": ["M4", "4-bit training"],
  "https://github.com/ollama/ollama/tree/main/docs": ["M5", "model import"],
  "https://colab.research.google.com": ["M4", "free GPU"],
  "https://docs.runpod.io": ["M4", "rented GPU"],
  "https://huggingface.co/docs/peft": ["M4", "adapters"],
  "https://huggingface.co/docs/trl": ["M4", "SFT trainer"],
  "https://github.com/ggml-org/llama.cpp": ["M5", "GGUF", "quantization"],
  "https://docs.vllm.ai": ["M5", "serving"]
 },
 p: [
  ["Test leakage", "Split taken after augmentation; near-identical prompts in train and test"],
  ["Chat template mismatch", "Training text built without the tokenizer's chat template; the tuned model rambles at inference"],
  ["Different prompts for baseline and tuned models", "Two scoring scripts or two prompt formats"],
  ["Leaving a rented GPU running", "No shutdown step; no end time recorded in PROGRESS.md"]
 ],
 q: [
  "Why does LoRA train so few parameters, and what does the rank control?",
  "What evidence would convince you that prompting is enough?",
  "How can quantization change accuracy, and how do you check?",
  "What can leak between train and test besides exact duplicates?"
 ]
},

search: {
 g: [
  ["scripts/run_bench.py; results/bench/DATE-DATASET.csv with one row per method", "Some methods missing", "All five methods on two or more BEIR datasets", "Three datasets plus a late-interaction model such as ColBERT"],
  ["results/bench/ files with recall@10, nDCG@10, MRR, p50 latency and index size columns", "Quality metrics only", "Every row has all quality and cost columns", "p95 latency and CPU vs GPU timings too"],
  ["eval/own_qrels.tsv with 50+ query–document pairs; results/bench/DATE-own.csv", "Fewer than 50 pairs", "50+ labelled pairs, all methods scored", "A second labelling pass with agreement measured"],
  ["docs/recommendation.md (one page) citing the results", "Draft without numbers", "Recommendation with numbers and trade-offs", "Adopted in the RAG project, with a link to that change"]
 ],
 d: [
  "Results file where BM25 nDCG@10 is within about 3 points of a published BM25 figure for the dataset (Pyserini's BEIR results or the BEIR paper), naming the source",
  "Table of deltas and latencies in docs/recommendation.md",
  "Link to the RAG project's docs/stack.md entry or commit (not applicable until the RAG project exists)"
 ],
 m: [
  "scripts/run_bench.py loads and scores SciFact end to end, writing results/bench/DATE-scifact.csv.",
  "results/bench/ has BM25 and one dense model, with a note comparing BM25 with the published figure.",
  "results/bench/ has every variant scored by the same harness.",
  "eval/own_qrels.tsv has 50+ pairs, and results/bench/DATE-own.csv scores every method.",
  "docs/recommendation.md (one page) cites the results files."
 ],
 r: ["G1", "G2", "G3", "D1", "D2"],
 t: {
  "https://nlp.stanford.edu/IR-book/": ["M1", "metrics", "scoring"],
  "https://arxiv.org/abs/2104.08663": ["M1", "M2", "benchmark design"],
  "https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf": ["M3", "rank fusion"],
  "https://arxiv.org/abs/2004.12832": ["M3", "late interaction"],
  "https://huggingface.co/spaces/mteb/leaderboard": ["M3", "model choice"],
  "https://github.com/quickwit-oss/tantivy": ["M2", "BM25 engine"],
  "https://github.com/beir-cellar/beir": ["M1", "data loading"],
  "https://github.com/xhluca/bm25s": ["M2", "BM25"],
  "https://github.com/AmenRa/ranx": ["M1", "M3", "metrics", "fusion"],
  "https://sbert.net": ["M3", "dense retrieval", "reranking"]
 },
 p: [
  ["Self-matches inflating scores", "On datasets like ArguAna or Quora, query ids that also appear as document ids aren't excluded (ignore_identical_ids)"],
  ["Reranking too few candidates", "Reranker applied only to the first stage's top 10, so recall@10 can't change; gains show only in nDCG and MRR"],
  ["Cold-start latency in timings", "First run includes model download or cold caches"],
  ["Untuned BM25 tokenization", "No lowercasing or stemming; BM25 far below published numbers"]
 ],
 q: [
  "What does nDCG reward that recall@10 doesn't?",
  "Why does reciprocal rank fusion work without calibrated scores?",
  "When is a cross-encoder reranker too expensive?",
  "Why might BEIR results not transfer to your own notes?"
 ]
},

mlops: {
 g: [
  ["feature_repo/ definitions; training script using get_historical_features; tests", "Features computed in pandas outside the store", "The training set is built only from feature views", "Feature tests and a data-quality check on materialization"],
  ["results/mlflow/DATE-runs.csv export; registered model; promotion script", "Runs tracked but no registry", "Models registered with aliases (such as champion and challenger) and a promotion script", "Promotion gated in code by a holdout comparison"],
  ["Service code; tests/test_predict.py with a fixture entity id", "Service takes raw features as input", "Service fetches online features by entity id", "Latency measured and a shadow model supported"],
  ["Drift reports in results/drift/; a scheduled job; trigger code", "Manual report only", "Scheduled drift report and a trigger that starts retraining", "Alert routing and a documented drift threshold"]
 ],
 d: [
  "No feature logic outside feature_repo/, plus a test comparing offline and online values for a sample entity",
  "Rollback script or flag, and a log of using it in results/runs/",
  "results/drift/DATE-simulated/ with the report, the retraining run id and the promotion decision"
 ],
 m: [
  "feast apply succeeds on feature_repo/, and a training set from get_historical_features is saved with its row count in results/.",
  "results/mlflow/DATE-runs.csv lists the compared runs, and tests/test_promote.py covers the promotion script.",
  "tests/test_predict.py passes, calling the service with a fixture entity id.",
  "results/drift/ holds a report generated on deliberately shifted data.",
  "results/drift/DATE-simulated/ holds the report, the retraining run id and the logged promotion decision."
 ],
 r: ["G2", "G4", "D2", "D3"],
 t: {
  "https://developers.google.com/machine-learning/guides/rules-of-ml": ["M1", "M5", "ML practices"],
  "https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html": ["M1", "M4", "system design"],
  "https://www.oreilly.com/library/view/designing-machine-learning/9781098107956/": ["M3", "M4", "deployment", "monitoring"],
  "https://lightgbm.readthedocs.io": ["M2", "model training"],
  "https://fastapi.tiangolo.com": ["M3", "serving"],
  "https://www.kaggle.com/datasets/blastchar/telco-customer-churn": ["M1", "dataset"],
  "https://docs.feast.dev": ["M1", "M3", "feature store", "point-in-time joins"],
  "https://mlflow.org/docs/latest/": ["M2", "tracking", "registry"],
  "https://github.com/evidentlyai/evidently": ["M4", "drift"],
  "https://github.com/bentoml/BentoML": ["M3", "serving"]
 },
 p: [
  ["Point-in-time leakage", "Training joins the latest feature values rather than values as of each event"],
  ["Serving re-implements features", "Feature calculations duplicated in the API handler"],
  ["Drift alerts with no action", "Reports generated but no trigger code"],
  ["Selecting and promoting on the same test set", "One test split used for model selection and the final promotion check"]
 ],
 q: [
  "What is training/serving skew, and how does a feature store reduce it?",
  "Why serve by alias rather than by version number?",
  "Inputs drifted but accuracy held. Should you retrain?",
  "How would you test a rollback?"
 ]
}

});
