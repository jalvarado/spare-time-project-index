# Orchestrated ELT with data contracts

- **id:** `elt` · **spec:** 1.2
- **Area:** Data engineering · **Level:** Intermediate · **Time:** 3 weekends · **Cost:** $0 local, ~$5 on a VPS
- **Technologies:** Dagster, dlt, dbt Core, Soda / dbt tests, Postgres, DuckDB

Ingest public APIs (weather, transit GTFS) on a schedule, model them in dbt and block bad data before it reaches dashboards.

## Why

Orchestration, incremental loading and data quality are the day-to-day of data engineering. Building a small pipeline with asset-based orchestration and contracts teaches the habits that keep production pipelines boring.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. Ingest two public APIs (Open-Meteo weather and a GTFS transit feed) on a schedule with dlt (needs a real run)

- **Evidence:** pipelines/ dlt code; schedule definition; load info in results/runs/
- **Partial:** One source
- **Met:** Both sources load incrementally on a schedule
- **Exceeded:** Schema-change alerts as well

### G2. Model them in dbt with staging, intermediate and mart layers, using incremental models

- **Evidence:** dbt models in models/staging, models/intermediate and models/marts; at least one incremental model; dbt tests in schema YAML
- **Partial:** No incremental model
- **Met:** All three layers and an incremental model with a unique key
- **Exceeded:** A snapshot (slowly changing dimension) model too

### G3. Orchestrate everything as Dagster assets with lineage, partitions and backfills (needs a real run)

- **Evidence:** Dagster definitions; backfill evidence in results/runs/
- **Partial:** Assets without partitions
- **Met:** Daily partitions and a completed backfill
- **Exceeded:** Sensors and freshness checks

### G4. Quality checks that stop bad data before the marts, plus a data contract for one source

- **Evidence:** dbt or Soda checks; contracts/ YAML; a test where a broken fixture fails
- **Partial:** Checks on marts only
- **Met:** Failing checks block downstream assets, and one contract is enforced
- **Exceeded:** Contract checked in CI against a sample of the live source

## Learning goals

- Asset-based orchestration and backfills
- Incremental models and idempotent loads
- Data contracts and quality gates

## Milestones

### M1. Ingest

dlt pipelines into DuckDB, with incremental cursors and schema evolution handled.

**Finished when:** pipelines/ loads both sources into DuckDB twice, and results/runs/DATE-load-info.json shows the second load fetching only new rows.

### M2. Model

dbt project with sources, tests and one incremental model.

**Finished when:** dbt build passes, with its output in results/runs/, and includes one incremental model with a unique key.

### M3. Orchestrate

Wrap dlt and dbt as Dagster assets; add a daily schedule and partitions; run one partition twice and check the results match.

**Finished when:** Dagster definitions load, results/runs/DATE-backfill.log shows a completed backfill, and results/runs/DATE-idempotency.md shows one partition run twice with matching hashes.

### M4. Quality

dbt tests plus Soda or datacontract-cli checks; failing checks block downstream assets.

**Finished when:** A test with a broken fixture fails the checks and stops the run before the marts, and contracts/ holds one enforced contract.

### M5. CI

GitHub Actions that builds only changed models against a small sample.

**Finished when:** The CI workflow builds only changed models (state:modified+) against a sample, shown in a CI log in results/runs/.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js elt ../elt-project
cd ../elt-project && git init
```

1. Install the tools.

```
uv init
uv add "dlt[duckdb]" dbt-duckdb dagster dagster-webserver dagster-dbt dagster-dlt
```

2. Scaffold a dlt REST API pipeline and point it at Open-Meteo (no key needed).

```
uv run dlt init rest_api duckdb
```

3. Create the dbt project on the same DuckDB file.

```
uv run dbt init transform
```

4. Follow the Dagster quickstart to create a project, load the dbt project with dagster-dbt and the dlt source with dagster-dlt, then start the UI.

```
uv run dagster dev
```

5. Write one data contract (YAML) for the weather source before you add more sources.

**Stretch:** Add CI that builds only changed dbt models against a slim dev dataset.

## Done when

- **D1.** Re-running any day's partition gives the same result _(needs a real run)_  
  _Evidence:_ results/runs/DATE-idempotency.md: one partition run twice, row counts or hashes compared
- **D2.** A broken source schema stops the pipeline before the marts  
  _Evidence:_ tests/ or a results/runs/ log where a broken schema fixture stops the run before the marts
- **D3.** You can backfill a month from the UI _(needs a real run)_  
  _Evidence:_ results/runs/DATE-backfill.log for a month of partitions

## Pitfalls and misconceptions

- **Incremental logic that isn't idempotent.** Symptom in code: Incremental filter on now() rather than the partition key
- **Checks that only warn.** Symptom in code: severity: warn on key tests
- **Mixed time zones.** Symptom in code: Timestamps without time zones; daily partitions off by hours
- **Credentials committed.** Symptom in code: Passwords in a committed profiles.yml

## Check your understanding

1. Why should a partition run be a pure function of its inputs?
2. What's the difference between a data contract and a data test?
3. How does slim CI decide which models to build?
4. What happens to an incremental model when the upstream schema changes?

## Reading

### Start here

- [Functional Data Engineering (Maxime Beauchemin)](https://maximebeauchemin.medium.com/functional-data-engineering-a-modern-paradigm-for-batch-data-processing-2327ec32c42a): Idempotent, partitioned, reproducible pipelines. _Covers: M1, M3, idempotency, partitions_
- [Fundamentals of Data Engineering (Reis and Housley)](https://www.oreilly.com/library/view/fundamentals-of-data/9781098108298/): Book: the whole lifecycle. _Covers: M1, M2, M3, data lifecycle_

### Go deeper

- [Data Contract Specification](https://datacontract.com): A YAML standard for contracts, with a CLI. _Covers: M4, data contracts_
- [dbt best-practice guides](https://docs.getdbt.com/best-practices): Project structure and layering. _Covers: M2, layering_

### Tools and docs

- [GTFS reference](https://gtfs.org/documentation/schedule/reference/): The transit feed format you ingest. _Covers: M1, source format_
- [datacontract-cli](https://github.com/datacontract/datacontract-cli): Testing data against a contract. _Covers: M4, contract tests_
- [dbt incremental models](https://docs.getdbt.com/docs/build/incremental-models): The incremental model in milestone 2. _Covers: M2, incremental models_
- [dbt state selection (slim CI)](https://docs.getdbt.com/reference/node-selection/methods): Building only changed models in CI. _Covers: M5, slim CI_
- [Dagster](https://docs.dagster.io): Assets, partitions, dbt and dlt integrations. _Covers: M3, assets, partitions, backfills_
- [dlt](https://dlthub.com/docs/intro): Python-first ingestion. _Covers: M1, ingestion_
- [dbt](https://docs.getdbt.com): Modelling and tests. _Covers: M2, modelling, tests_
- [Soda](https://docs.soda.io): Data quality checks. _Covers: M4, quality checks_
- [Open-Meteo API](https://open-meteo.com/en/docs): Free weather data source. _Covers: M1, source API_

Learning path: Modern data platform (previous: lake, next: privacy).

Repo conventions: see conventions.md.
