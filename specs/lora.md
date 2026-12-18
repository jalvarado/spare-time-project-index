# Fine-tune a small model with LoRA

- **id:** `lora` · **spec:** 1.2
- **Area:** ML engineering · **Level:** Advanced · **Time:** 3 weekends · **Cost:** $0 with GPU, else $10–20 rented
- **Technologies:** Unsloth, Hugging Face PEFT, TRL, Qwen 2.5 / Llama 3.2, RunPod / Colab

Fine-tune a 1–3B open model on a narrow task (classifying your support tickets, SQL generation) and test it against prompting a larger model.

## Why

Knowing when fine-tuning beats a better prompt or a bigger model is a judgement many teams get wrong. Training a small model yourself, on a free or cheap GPU, shows you the real costs: data preparation, evaluation and serving.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. A task-specific dataset of 1,000–5,000 examples with a held-out test set

- **Evidence:** dataset/README.md dataset card (counts, sources, dedup method); split script; dataset/train.jsonl and dataset/test.jsonl if under about 10 MB, otherwise hashes in data/MANIFEST.md
- **Partial:** Under 1,000 examples, or split done after augmentation
- **Met:** 1,000–5,000 deduplicated examples with a fixed held-out test set
- **Exceeded:** Near-duplicate check across splits and a documented label-quality audit

### G2. A prompted baseline with a large model, and a fine-tuned 1–3B model, scored on the same test set (needs a real run)

- **Evidence:** results/baselines/DATE.csv and results/tuned/DATE.csv from the same scoring script
- **Partial:** Only one baseline
- **Met:** Small prompted, large prompted and tuned models scored on the same test set
- **Exceeded:** Several seeds or confidence intervals

### G3. The tuned model exported to GGUF and served locally through Ollama (needs a real run)

- **Evidence:** Modelfile; results/runs/DATE-ollama.log of the tuned model answering
- **Partial:** GGUF exported but never loaded
- **Met:** Ollama serves the tuned model, scoring within 2 points of the pre-export model
- **Exceeded:** Two or more quantization levels compared

### G4. A written comparison of accuracy, latency and cost per 1,000 calls (needs a real run)

- **Evidence:** README Results table with accuracy, p50 latency and cost per 1,000 calls, each linked to its results file
- **Partial:** Accuracy only
- **Met:** All three measures for every model
- **Exceeded:** Break-even analysis that includes training cost

## Learning goals

- When fine-tuning beats prompting and when it doesn't
- Dataset preparation and leakage
- Quantization and serving with GGUF / vLLM

## Milestones

### M1. Choose a narrow task

Ticket classification, SQL from questions over one schema, or rewriting text into your house style.

**Finished when:** docs/adr/0001 states the task and its success metric.

### M2. Build the dataset

Collect or generate examples; deduplicate; split train and test before anything else so nothing leaks.

**Finished when:** dataset/ holds train and test files with the dataset card (or, for sets over about 10 MB, data/MANIFEST.md lists them with hashes).

### M3. Baselines

Score a prompted small model and a prompted large model on the test set.

**Finished when:** results/baselines/DATE.csv scores the small and large prompted models with the shared scoring script.

### M4. Train

QLoRA with Unsloth on a free Colab T4 or a rented GPU for an hour or two. Track loss and test accuracy.

**Finished when:** The training config and results/runs/DATE-train-loss.csv are committed, and PROGRESS.md records when the GPU was shut down.

### M5. Serve and compare

Export to GGUF, load into Ollama, re-run the test set, write up the trade-offs.

**Finished when:** results/tuned/DATE.csv and results/runs/DATE-ollama.log exist, and README Results has the comparison table.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js lora ../lora-project
cd ../lora-project && git init
```

1. Write examples as JSONL in chat format, one per line, and split them now.

```
{"messages": [{"role": "user", "content": "Ticket: I was charged twice"}, {"role": "assistant", "content": "billing"}]}
```

2. Open an Unsloth notebook for a current small base model (the model name below is an example) (linked from the Unsloth docs) in Colab, or install locally on an NVIDIA GPU.

```
pip install unsloth
```

3. The core of the training script looks like this (the notebooks fill in the rest).

```
from unsloth import FastLanguageModel
model, tok = FastLanguageModel.from_pretrained("unsloth/Qwen2.5-1.5B-Instruct",
                                               max_seq_length=2048, load_in_4bit=True)
model = FastLanguageModel.get_peft_model(model, r=16, lora_alpha=16,
    target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"])
# ...then train with TRL's SFTTrainer on your train.jsonl
model.save_pretrained_gguf("tuned", tok, quantization_method="q4_k_m")
```

4. Load the GGUF file into Ollama with a Modelfile containing FROM ./tuned/<file>.gguf, then score it.

```
ollama create ticket-classifier -f Modelfile
ollama run ticket-classifier "Ticket: How do I reset my password?"
```

5. Shut down any rented GPU as soon as training finishes.

**Stretch:** Distil: label data with a large model, train the small one, compare accuracy and cost.

## Done when

- **D1.** The test set was never seen in training  
  _Evidence:_ Leakage check output in results/ showing zero overlap between train and test hashes
- **D2.** You can state, with numbers, whether tuning was worth it for this task _(needs a real run)_  
  _Evidence:_ README Results verdict sentence, linked to results/baselines/ and results/tuned/
- **D3.** The tuned model answers from Ollama on your laptop _(needs a real run)_  
  _Evidence:_ results/runs/DATE-ollama.log

## Pitfalls and misconceptions

- **Test leakage.** Symptom in code: Split taken after augmentation; near-identical prompts in train and test
- **Chat template mismatch.** Symptom in code: Training text built without the tokenizer's chat template; the tuned model rambles at inference
- **Different prompts for baseline and tuned models.** Symptom in code: Two scoring scripts or two prompt formats
- **Leaving a rented GPU running.** Symptom in code: No shutdown step; no end time recorded in PROGRESS.md

## Check your understanding

1. Why does LoRA train so few parameters, and what does the rank control?
2. What evidence would convince you that prompting is enough?
3. How can quantization change accuracy, and how do you check?
4. What can leak between train and test besides exact duplicates?

## Reading

### Start here

- [Practical tips for finetuning LLMs using LoRA (Sebastian Raschka)](https://magazine.sebastianraschka.com/p/practical-tips-for-finetuning-llms): Rank, alpha, epochs and what actually matters. _Covers: M4, hyperparameters_
- [Unsloth docs](https://docs.unsloth.ai): Notebooks per model, export to GGUF and Ollama. _Covers: M4, M5, training, GGUF export_

### Go deeper

- [LoRA (Hu et al., 2021)](https://arxiv.org/abs/2106.09685): Low-rank adaptation, the original paper. _Covers: M4, LoRA method_
- [QLoRA (Dettmers et al., 2023)](https://arxiv.org/abs/2305.14314): 4-bit quantized fine-tuning. _Covers: M4, 4-bit training_

### Tools and docs

- [Importing models into Ollama](https://github.com/ollama/ollama/tree/main/docs): Modelfile and GGUF import. _Covers: M5, model import_
- [Google Colab](https://colab.research.google.com): Free GPU notebooks for training. _Covers: M4, free GPU_
- [RunPod docs](https://docs.runpod.io): Renting a GPU by the hour. _Covers: M4, rented GPU_
- [Hugging Face PEFT](https://huggingface.co/docs/peft): Adapters and LoRA in the HF stack. _Covers: M4, adapters_
- [Hugging Face TRL](https://huggingface.co/docs/trl): SFT, DPO and other trainers. _Covers: M4, SFT trainer_
- [llama.cpp](https://github.com/ggml-org/llama.cpp): GGUF format and quantization. _Covers: M5, GGUF, quantization_
- [vLLM](https://docs.vllm.ai): High-throughput serving, including LoRA adapters. _Covers: M5, serving_

Repo conventions: see conventions.md.
