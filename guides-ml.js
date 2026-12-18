// Project guides: ML engineering
window.G = window.G || {};
Object.assign(window.G, {

lora: {
 why: "Knowing when fine-tuning beats a better prompt or a bigger model is a judgement many teams get wrong. Training a small model yourself, on a free or cheap GPU, shows you the real costs: data preparation, evaluation and serving.",
 goals: [
  "A task-specific dataset of 1,000–5,000 examples with a held-out test set",
  "A prompted baseline with a large model, and a fine-tuned 1–3B model, scored on the same test set",
  "The tuned model exported to GGUF and served locally through Ollama",
  "A written comparison of accuracy, latency and cost per 1,000 calls"
 ],
 phases: [
  ["Choose a narrow task", "Ticket classification, SQL from questions over one schema, or rewriting text into your house style."],
  ["Build the dataset", "Collect or generate examples; deduplicate; split train and test before anything else so nothing leaks."],
  ["Baselines", "Score a prompted small model and a prompted large model on the test set."],
  ["Train", "QLoRA with Unsloth on a free Colab T4 or a rented GPU for an hour or two. Track loss and test accuracy."],
  ["Serve and compare", "Export to GGUF, load into Ollama, re-run the test set, write up the trade-offs."]
 ],
 start: [
  ["Write examples as JSONL in chat format, one per line, and split them now.", `{"messages": [{"role": "user", "content": "Ticket: I was charged twice"}, {"role": "assistant", "content": "billing"}]}`],
  ["Open an Unsloth notebook for a current small base model (the model name below is an example) (linked from the Unsloth docs) in Colab, or install locally on an NVIDIA GPU.", `pip install unsloth`],
  ["The core of the training script looks like this (the notebooks fill in the rest).", `from unsloth import FastLanguageModel
model, tok = FastLanguageModel.from_pretrained("unsloth/Qwen2.5-1.5B-Instruct",
                                               max_seq_length=2048, load_in_4bit=True)
model = FastLanguageModel.get_peft_model(model, r=16, lora_alpha=16,
    target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"])
# ...then train with TRL's SFTTrainer on your train.jsonl
model.save_pretrained_gguf("tuned", tok, quantization_method="q4_k_m")`],
  ["Load the GGUF file into Ollama with a Modelfile containing FROM ./tuned/<file>.gguf, then score it.", `ollama create ticket-classifier -f Modelfile
ollama run ticket-classifier "Ticket: How do I reset my password?"`],
  ["Shut down any rented GPU as soon as training finishes.", null]
 ],
 read: {
  start: [
   ["Practical tips for finetuning LLMs using LoRA (Sebastian Raschka)", "https://magazine.sebastianraschka.com/p/practical-tips-for-finetuning-llms", "Rank, alpha, epochs and what actually matters."],
   ["Unsloth docs", "https://docs.unsloth.ai", "Notebooks per model, export to GGUF and Ollama."]
  ],
  deep: [
   ["LoRA (Hu et al., 2021)", "https://arxiv.org/abs/2106.09685", "Low-rank adaptation, the original paper."],
   ["QLoRA (Dettmers et al., 2023)", "https://arxiv.org/abs/2305.14314", "4-bit quantized fine-tuning."]
  ],
  docs: [
   ["Importing models into Ollama", "https://github.com/ollama/ollama/tree/main/docs", "Modelfile and GGUF import."],
   ["Google Colab", "https://colab.research.google.com", "Free GPU notebooks for training."],
   ["RunPod docs", "https://docs.runpod.io", "Renting a GPU by the hour."],
   ["Hugging Face PEFT", "https://huggingface.co/docs/peft", "Adapters and LoRA in the HF stack."],
   ["Hugging Face TRL", "https://huggingface.co/docs/trl", "SFT, DPO and other trainers."],
   ["llama.cpp", "https://github.com/ggml-org/llama.cpp", "GGUF format and quantization."],
   ["vLLM", "https://docs.vllm.ai", "High-throughput serving, including LoRA adapters."]
  ]
 },
 done: ["The test set was never seen in training", "You can state, with numbers, whether tuning was worth it for this task", "The tuned model answers from Ollama on your laptop"]
},

search: {
 why: "Retrieval quality decides most RAG quality, and the choice between keyword, dense and hybrid search is usually made by habit. Running a proper benchmark teaches information-retrieval metrics and how to choose with evidence.",
 goals: [
  "Evaluate BM25, two dense embedding models, hybrid fusion and a cross-encoder reranker on 2–3 BEIR datasets",
  "Report recall@10, nDCG@10 and MRR, plus latency and index size",
  "Repeat on a small labelled set built from your own notes",
  "Write a one-page recommendation for your RAG project"
 ],
 phases: [
  ["Set up", "Download SciFact and FiQA (small BEIR datasets) and write the evaluation loop."],
  ["Baselines", "BM25 and one small embedding model; check your numbers roughly match published ones."],
  ["Variants", "A larger embedding model, reciprocal rank fusion of BM25 and dense, and a cross-encoder reranker on the top 50."],
  ["Your data", "Label 50 query–document pairs from your notes and re-run."],
  ["Write up", "A results table, cost and latency, and what you'll use in the RAG project."]
 ],
 start: [
  ["Install the libraries.", `uv init ir-bench && cd ir-bench
uv add beir sentence-transformers bm25s ranx`],
  ["Download a dataset with BEIR's helper and load it.", `from beir import util
from beir.datasets.data_loader import GenericDataLoader

url = "https://public.ukp.informatik.tu-darmstadt.de/thakur/BEIR/datasets/scifact.zip"
path = util.download_and_unzip(url, "datasets")
corpus, queries, qrels = GenericDataLoader(path).load(split="test")`],
  ["Score any retriever with ranx; a run is a dict of query id to {doc id: score}.", `from ranx import Qrels, Run, evaluate
print(evaluate(Qrels(qrels), Run(run), ["recall@10", "ndcg@10", "mrr"]))`],
  ["Fuse BM25 and dense runs with ranx.fuse(method=\"rrf\") and compare.", null]
 ],
 read: {
  start: [
   ["Introduction to Information Retrieval (Manning et al.)", "https://nlp.stanford.edu/IR-book/", "Free textbook; chapters 6 and 8 cover scoring and evaluation."],
   ["BEIR paper (Thakur et al., 2021)", "https://arxiv.org/abs/2104.08663", "Why zero-shot retrieval is hard and how to measure it."]
  ],
  deep: [
   ["Reciprocal Rank Fusion (Cormack et al., 2009)", "https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf", "The fusion method used for hybrid search."],
   ["ColBERT (Khattab and Zaharia, 2020)", "https://arxiv.org/abs/2004.12832", "Late interaction: between bi-encoders and cross-encoders."],
   ["MTEB leaderboard", "https://huggingface.co/spaces/mteb/leaderboard", "Retrieval scores for current embedding models."]
  ],
  docs: [
   ["Tantivy", "https://github.com/quickwit-oss/tantivy", "Fast BM25 engine (the card's Tantivy option)."],
   ["BEIR", "https://github.com/beir-cellar/beir", "Datasets and loaders."],
   ["bm25s", "https://github.com/xhluca/bm25s", "Fast BM25 in Python."],
   ["ranx", "https://github.com/AmenRa/ranx", "IR metrics and rank fusion."],
   ["Sentence Transformers", "https://sbert.net", "Bi-encoders and cross-encoder rerankers."]
  ]
 },
 done: ["Your BM25 baseline is close to published numbers, so your harness is trustworthy", "You know how many points hybrid and reranking add, and at what latency", "The RAG project uses the winner"]
},

mlops: {
 why: "Most ML failures happen after training: features computed differently in production, models nobody can roll back, silent drift. Building the whole lifecycle once, small, makes those failure modes concrete.",
 goals: [
  "A tabular model (churn or demand) trained from features defined once in a feature store",
  "Experiments and models tracked in MLflow, with promotion between registry aliases (challenger to champion)",
  "An HTTP prediction service that reads online features",
  "Drift reports comparing production inputs with training data, and a retraining trigger"
 ],
 phases: [
  ["Data and features", "Pick a public dataset (Telco churn, UCI Online Retail). Define entities and feature views in Feast."],
  ["Train and track", "LightGBM with MLflow autologging; compare runs; register the best model."],
  ["Serve", "FastAPI or BentoML service that fetches online features and calls the registered model."],
  ["Monitor", "Log predictions; run Evidently drift reports on a schedule."],
  ["Close the loop", "Retrain on drift and promote only if the new model beats the old one on a holdout."]
 ],
 start: [
  ["Install the stack.", `uv init churn && cd churn
uv add mlflow feast lightgbm scikit-learn pandas evidently fastapi uvicorn`],
  ["Start the MLflow UI in its own terminal (it keeps running).", `uv run mlflow ui --port 5001`],
  ["In a second terminal, create a Feast repo and register its example features.", `uv run feast init features && cd features/feature_repo && uv run feast apply`],
  ["Train with autologging and register the model.", `import mlflow, lightgbm as lgb
from sklearn.metrics import roc_auc_score
mlflow.set_tracking_uri("http://localhost:5001")
mlflow.lightgbm.autolog()
with mlflow.start_run():
    model = lgb.LGBMClassifier(n_estimators=300).fit(X_train, y_train)
    mlflow.log_metric("test_auc", roc_auc_score(y_test, model.predict_proba(X_test)[:, 1]))
    mlflow.lightgbm.log_model(model, "model", registered_model_name="churn")`],
  ["Build training sets with feast get_historical_features so the point-in-time join is handled for you, and materialize the same features to the online store for serving.", null]
 ],
 read: {
  start: [
   ["Rules of Machine Learning (Google)", "https://developers.google.com/machine-learning/guides/rules-of-ml", "43 hard-won rules; read the first 20."],
   ["Hidden Technical Debt in ML Systems (Sculley et al.)", "https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html", "Why the model is the small box."]
  ],
  deep: [
   ["Designing Machine Learning Systems (Chip Huyen)", "https://www.oreilly.com/library/view/designing-machine-learning/9781098107956/", "Book: data, features, deployment, monitoring."]
  ],
  docs: [
   ["LightGBM", "https://lightgbm.readthedocs.io", "The model library used in training."],
   ["FastAPI", "https://fastapi.tiangolo.com", "Serving option for the prediction API."],
   ["Telco customer churn dataset", "https://www.kaggle.com/datasets/blastchar/telco-customer-churn", "Suggested public dataset."],
   ["Feast", "https://docs.feast.dev", "Feature store concepts and quickstart."],
   ["MLflow", "https://mlflow.org/docs/latest/", "Tracking and model registry."],
   ["Evidently", "https://github.com/evidentlyai/evidently", "Drift and data-quality reports."],
   ["BentoML", "https://github.com/bentoml/BentoML", "Model serving."]
  ]
 },
 done: ["Training and serving read features from the same definitions", "You can roll back to the previous model in one step", "A simulated drift event triggers retraining and a promotion decision"]
}

});
