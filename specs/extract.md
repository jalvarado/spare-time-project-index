# Document-to-JSON extraction pipeline

- **id:** `extract` · **spec:** 1.2
- **Area:** AI & LLM apps · **Level:** Intermediate · **Time:** 2 weekends · **Cost:** $0 local
- **Technologies:** Docling, Ollama vision models, Pydantic, Structured outputs, DuckDB

Turn receipts, invoices or bank statements into validated structured records with confidence scores and a review queue.

## Why

Turning messy documents into reliable structured data is one of the most valuable everyday uses of LLMs. It teaches schema design, validation and the honest handling of uncertainty.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. Extract receipts or invoices into a Pydantic schema with line items, totals and dates (needs a real run)

- **Evidence:** schema.py with Pydantic models; tests/test_schema.py; results/extract/DATE-text.jsonl
- **Partial:** Merchant and total only
- **Met:** Line items, totals and dates for all 30 documents, failures recorded
- **Exceeded:** Also currency, tax and multi-page documents

### G2. Validate results (totals add up, dates parse) and route failures to a review queue

- **Evidence:** Validators in code; tests/test_validation.py; a review queue table or folder
- **Partial:** Validation runs but failures are dropped
- **Met:** Every failing record reaches the review queue with its reason
- **Exceeded:** A small review UI writes corrections back to the labels

### G3. Compare text-first (OCR or layout parsing, then an LLM) with a vision model reading the image directly (needs a real run)

- **Evidence:** results/extract/DATE-accuracy.csv with per-field accuracy for both pipelines on the 15 labelled documents
- **Partial:** One pipeline scored
- **Met:** Both pipelines scored per field on the same labels
- **Exceeded:** Errors broken down by document type (photo, scan, digital)

### G4. Store results in DuckDB with a link back to the source file

- **Evidence:** DuckDB schema in sql/; source_path and pipeline_version columns; a sample query in README
- **Partial:** Stored without a link to the source
- **Met:** Every row has its source path and pipeline version
- **Exceeded:** Re-extraction is idempotent by file hash

## Learning goals

- Structured output and schema validation
- OCR vs vision-language models
- Confidence thresholds and human review

## Milestones

### M1. Collect 30 documents

Real ones of mixed quality: photos, scans, digital PDFs. Hand-label 15 as ground truth.

**Finished when:** data/ (ignored) holds the 30 documents, data/MANIFEST.md lists them with hashes, and eval/labels/ holds 15 hand labels. Documents are committed only if synthetic or yours to share.

### M2. Text-first pipeline

Docling to Markdown, then an LLM with structured output into your schema.

**Finished when:** results/extract/DATE-text.jsonl holds validated output or a recorded failure for every document.

### M3. Vision pipeline

Send page images to a vision model with the same schema; compare field accuracy.

**Finished when:** results/extract/DATE-vision.jsonl covers the same documents, and results/extract/DATE-accuracy.csv scores both pipelines.

### M4. Validate and review

Business rules plus a simple review UI for low-confidence records.

**Finished when:** tests/test_validation.py passes, and the review queue holds every failing record with its reason.

### M5. Load

Write to DuckDB; query spending by month and merchant.

**Finished when:** README Results shows the March groceries query and its output from DuckDB.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js extract ../extract-project
cd ../extract-project && git init
```

1. Install the tools and a vision-capable model.

```
uv init
uv add docling pydantic ollama duckdb
ollama pull qwen2.5vl:7b
ollama pull llama3.1:8b
```

2. Convert a document to Markdown to see what the parser gives you.

```
uv run docling ./samples/receipt-01.pdf --to md --output ./out
```

3. Define the schema and ask for JSON that matches it.

```
from pydantic import BaseModel
import ollama, pathlib

class Item(BaseModel):
    description: str
    amount: float

class Receipt(BaseModel):
    merchant: str
    date: str
    items: list[Item]
    total: float

md = pathlib.Path("out/receipt-01.md").read_text()
r = ollama.chat(model="llama3.1:8b",
                messages=[{"role": "user", "content": "Extract this receipt:\n" + md}],
                format=Receipt.model_json_schema())
receipt = Receipt.model_validate_json(r["message"]["content"])
assert abs(sum(i.amount for i in receipt.items) - receipt.total) < 0.05, "total mismatch"
```

4. Score field-level accuracy against your 15 labelled documents before trying anything fancier.

**Stretch:** Feed the output into the local lakehouse as a new source.

## Done when

- **D1.** Field accuracy is measured, not guessed, for both pipelines _(needs a real run)_  
  _Evidence:_ results/extract/ accuracy file produced by a scoring script against eval/labels/
- **D2.** Records that fail validation never reach the database silently  
  _Evidence:_ tests/test_validation.py asserting failing records go to review, not the table
- **D3.** You can answer 'how much did I spend on groceries in March?' from the data _(needs a real run)_  
  _Evidence:_ README Results with the March groceries query and its output

## Pitfalls and misconceptions

- **Assuming schema-valid means correct.** Symptom in code: No business-rule checks after model_validate_json
- **Floats for money.** Symptom in code: amount: float, with total checks failing on rounding
- **Committing personal financial documents.** Symptom in code: Real receipts under eval/docs in a public repo
- **Scoring on documents used to tune prompts.** Symptom in code: No split between prompt-tuning documents and scoring documents

## Check your understanding

1. What can a JSON schema guarantee, and what must business rules check?
2. When would you expect a vision model to beat text-first extraction?
3. How would you set the confidence threshold for the review queue?
4. Why store the pipeline version with every record?

## Reading

### Start here

- [Structured outputs in Ollama](https://ollama.com/blog/structured-outputs): Constraining output to a JSON schema. _Covers: M2, M3, JSON schema output_
- [Instructor](https://python.useinstructor.com): Patterns for validated extraction with retries. _Covers: M2, M4, validation and retries_

### Go deeper

- [Docling technical report](https://arxiv.org/abs/2408.09869): How layout-aware document parsing works. _Covers: M2, layout parsing_

### Tools and docs

- [DuckDB](https://duckdb.org/docs/): Storing and querying the extracted records. _Covers: M5, storage, queries_
- [Qwen2.5-VL on Ollama](https://ollama.com/library/qwen2.5vl): The vision model used in the vision pipeline. _Covers: M3, vision model_
- [Docling](https://github.com/docling-project/docling): PDF, image and Office parsing. _Covers: M2, document parsing_
- [Pydantic](https://docs.pydantic.dev): Schemas and validation. _Covers: M2, M4, schemas_
- [Tesseract OCR](https://github.com/tesseract-ocr/tesseract): Classic OCR baseline for comparison. _Covers: M2, OCR baseline_

Repo conventions: see conventions.md.
