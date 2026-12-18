# Privacy-safe data pipeline

- **id:** `privacy` · **spec:** 1.2
- **Area:** Data engineering · **Level:** Intermediate · **Time:** 2–3 weekends · **Cost:** $0
- **Technologies:** Presidio, spaCy, Faker, dbt, DuckDB, Iceberg

Detect, mask and pseudonymize personal data as it enters your lakehouse, honour deletion requests, and share a dataset safely.

## Why

Personal data turns up in every pipeline, and the rules on it (GDPR, CCPA and others) shape the architecture: where data lands, who sees raw values, and how you delete a person from immutable files. Building it in once makes privacy a design habit rather than a clean-up project.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. A synthetic source with realistic PII (names, emails, phones, addresses, free-text tickets) generated with Faker

- **Evidence:** scripts/generate.py with a fixed seed; eval/pii_truth.csv recording where PII was placed
- **Partial:** Columns only, no free text
- **Met:** PII in columns and free text, with a ground-truth record
- **Exceeded:** Several locales and harder cases such as addresses inside sentences

### G2. PII detection on columns and free text with Presidio, with precision and recall measured against ground truth (needs a real run)

- **Evidence:** scripts/detect.py; results/privacy/DATE-detection.csv with precision and recall per entity type
- **Partial:** Detection run but not measured
- **Met:** Precision and recall per entity type against ground truth, with recall of at least 0.9 for emails and phone numbers (or the gap explained)
- **Exceeded:** Custom recognizers added and their effect measured

### G3. Raw PII confined to one restricted layer; everything downstream uses keyed pseudonyms, masks or nothing

- **Evidence:** dbt models or scripts for restricted and safe layers; access rules; tests/test_no_raw_pii.py scanning downstream tables
- **Partial:** Masking applied, but raw values still downstream
- **Met:** Raw PII only in the restricted layer, checked by a test
- **Exceeded:** Key rotation and access logging

### G4. A right-to-erasure flow that removes a person from every table and from old snapshots and files (needs a real run)

- **Evidence:** scripts/erase.py; results/privacy/DATE-erasure.md showing tables, snapshots and files checked
- **Partial:** Rows deleted, snapshots or files not checked
- **Met:** Person gone from tables, snapshots and data files, verified by script
- **Exceeded:** Erasure automated with an audit record

### G5. A shareable extract whose re-identification risk you have checked (needs a real run)

- **Evidence:** results/privacy/DATE-kanon.csv with k per quasi-identifier group; docs/adr on the release
- **Partial:** Extract created without a risk check
- **Met:** k-anonymity checked with k ≥ 5 for every group
- **Exceeded:** Differential privacy for aggregates with a stated epsilon

## Learning goals

- PII detection and measuring its precision and recall
- Pseudonymization vs anonymization, and re-identification risk
- Right to erasure on immutable storage: deletes, snapshots, orphan files

## Milestones

### M1. Generate data

Faker customers, orders and support tickets with PII in columns and in free text. Keep a record of where the PII is.

**Finished when:** scripts/generate.py (fixed seed) and eval/pii_truth.csv are committed, with synthetic data only.

### M2. Detect

Run Presidio over every column and ticket; compare with your record; tune score thresholds and add custom recognizers.

**Finished when:** results/privacy/DATE-detection.csv has precision and recall per entity type.

### M3. Protect

Land raw data in a restricted schema; dbt models pseudonymize with HMAC (key kept outside the repo), mask or drop fields; document each column's treatment.

**Finished when:** tests/test_no_raw_pii.py passes against the safe layers.

### M4. Erase

Delete a customer across raw and derived tables, expire Iceberg snapshots, then confirm the old data files are gone too. In a test, expiring snapshots with PyIceberg left the old file on disk, so check at the file level and clean up orphan files.

**Finished when:** results/privacy/DATE-erasure.md shows the person gone from tables, snapshots and data files, with a file-level check.

### M5. Share

Build an aggregated, generalized extract and check k-anonymity on quasi-identifiers such as postcode, birth year and gender.

**Finished when:** results/privacy/DATE-kanon.csv shows k ≥ 5 for every quasi-identifier group in the extract.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js privacy ../privacy-project
cd ../privacy-project && git init
```

1. Install the tools and Presidio's default spaCy model (about 400 MB; en_core_web_sm is a faster, less accurate option).

```
uv init
uv add presidio-analyzer presidio-anonymizer faker duckdb "pyiceberg[sql-sqlite,pyarrow]"
uv run python -m spacy download en_core_web_lg
```

2. Generate a raw table with PII in columns and in free text.

```
from faker import Faker
import duckdb

fake = Faker()
Faker.seed(7)
rows = [(i, fake.name(), fake.email(), fake.phone_number(), fake.postcode(),
         f"{fake.first_name()} says the parcel to {fake.street_address()} never arrived")
        for i in range(10_000)]
con = duckdb.connect("lab.duckdb")
con.execute("CREATE OR REPLACE TABLE raw_customers "
            "(id INT, name TEXT, email TEXT, phone TEXT, postcode TEXT, ticket TEXT)")
con.executemany("INSERT INTO raw_customers VALUES (?, ?, ?, ?, ?, ?)", rows)
```

3. Detect PII in the free text and look at what it finds.

```
from presidio_analyzer import AnalyzerEngine

analyzer = AnalyzerEngine()  # uses en_core_web_lg
for (ticket,) in con.execute("SELECT ticket FROM raw_customers LIMIT 5").fetchall():
    found = analyzer.analyze(text=ticket, language="en")
    print([(r.entity_type, ticket[r.start:r.end], round(r.score, 2)) for r in found])
```

4. Replace PII with keyed pseudonyms, not plain hashes, which can be reversed by hashing every likely email.

```
import hmac, hashlib, os
from presidio_anonymizer import AnonymizerEngine
from presidio_anonymizer.entities import OperatorConfig

KEY = os.environ["PSEUDONYM_KEY"].encode()  # outside the repo; rotating it unlinks old pseudonyms
pseudonym = lambda v: hmac.new(KEY, v.encode(), hashlib.sha256).hexdigest()[:16]

def scrub(text: str) -> str:
    found = analyzer.analyze(text=text, language="en")
    return AnonymizerEngine().anonymize(text=text, analyzer_results=found, operators={
        "DEFAULT": OperatorConfig("replace", {"new_value": "<PII>"}),
        "EMAIL_ADDRESS": OperatorConfig("custom", {"lambda": pseudonym}),
    }).text
```

5. Expect false positives. In a test run, Presidio labelled a US phone number as a UK NHS number; measuring against your record is how you find these.

6. For erasure on Iceberg (after loading the data there, as in the lakehouse project), delete the rows and expire old snapshots, then check the files on disk.

```
import datetime as dt
tbl.delete(delete_filter="customer_id == 42")
tbl.maintenance.expire_snapshots().older_than(dt.datetime.now(dt.timezone.utc)).commit()
# Now confirm no remaining data file still contains customer 42.
```

**Stretch:** Publish aggregate statistics with differential privacy using OpenDP.

## Done when

- **D1.** You know Presidio's precision and recall on your data _(needs a real run)_  
  _Evidence:_ results/privacy/ detection file
- **D2.** No table outside the restricted layer holds a raw email, phone or name  
  _Evidence:_ tests/test_no_raw_pii.py passing
- **D3.** After an erasure request, the person's data is gone from tables, snapshots and files _(needs a real run)_  
  _Evidence:_ results/privacy/ erasure file with a file-level check

## Pitfalls and misconceptions

- **Plain hashes as pseudonyms.** Symptom in code: sha256(email) with no key; reversible by hashing likely emails
- **Trusting detection without measuring it.** Symptom in code: No ground-truth file; detector output treated as complete
- **Erasure that stops at the table.** Symptom in code: DELETE run but old snapshots and data files never checked
- **Real personal data in the repo.** Symptom in code: Real names or exports in data/ or eval/
- **Pseudonymisation key in the repo.** Symptom in code: HMAC key in code, dbt vars or a committed .env, so anyone with the repo can reverse the pseudonyms

## Check your understanding

1. What is the difference between pseudonymization and anonymization?
2. Why does a keyed hash protect better than a plain hash?
3. How can a dataset with no names still identify people?
4. Why is deletion harder on immutable storage formats?

## Reading

### Start here

- [GDPR text (gdpr-info.eu)](https://gdpr-info.eu): Readable copy of the regulation; start with Articles 4, 5, 17 and 25. _Covers: M3, M4, legal basis, erasure_
- [Guide to protecting the confidentiality of PII (NIST SP 800-122)](https://csrc.nist.gov/pubs/sp/800/122/final): What counts as PII and how to protect it. _Covers: M1, M2, what counts as PII_
- [De-identifying government datasets (NIST SP 800-188)](https://csrc.nist.gov/pubs/sp/800/188/final): Pseudonymization, generalization and re-identification risk. _Covers: M3, M5, de-identification, re-identification risk_

### Go deeper

- [Robust de-anonymization of large sparse datasets (Narayanan and Shmatikov)](https://arxiv.org/abs/cs/0610105): The Netflix Prize re-identification paper. _Covers: M5, re-identification attacks_
- [OpenDP](https://opendp.org): Differential privacy library, for the stretch goal. _Covers: M5, differential privacy_

### Tools and docs

- [Microsoft Presidio](https://presidio.dataprivacystack.org/): Analyzer, anonymizer and custom recognizers. _Covers: M2, M3, detection, anonymization_
- [Faker](https://faker.readthedocs.io): Synthetic personal data. _Covers: M1, synthetic data_
- [Iceberg table maintenance](https://iceberg.apache.org/docs/latest/maintenance/): Expiring snapshots and removing orphan files. _Covers: M4, snapshot expiry, orphan files_
- [PyIceberg](https://py.iceberg.apache.org): Deletes and maintenance from Python. _Covers: M4, deletes_
- [dbt](https://docs.getdbt.com): Models that pseudonymize and mask. _Covers: M3, safe layers_

Learning path: Modern data platform (previous: elt, next: catalog).

Repo conventions: see conventions.md.
