# Semantic layer and BI as code

- **id:** `semantic` · **spec:** 1.2
- **Area:** Data engineering · **Level:** Intermediate · **Time:** 2 weekends · **Cost:** $0
- **Technologies:** dbt MetricFlow, Cube, Evidence.dev, Apache Superset, Text-to-SQL

Define metrics once and serve them consistently to dashboards, notebooks and an LLM that answers questions in plain English.

## Why

The same metric computed three ways in three dashboards is the most common analytics failure. A semantic layer defines metrics once, and it is also the safest way to let an LLM answer data questions.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. Define 5–10 metrics (revenue, active users, retention) once, in a semantic layer over your dbt models

- **Evidence:** models/ semantic models and metrics YAML; mf validate-configs output in results/
- **Partial:** Fewer than 5 metrics, or defined in dashboards
- **Met:** 5–10 metrics defined once and validated
- **Exceeded:** Derived and ratio metrics with documentation

### G2. Serve them to a BI-as-code dashboard kept in Git

- **Evidence:** dashboards/ (Evidence pages) in Git; build passes in CI
- **Partial:** Dashboard queries raw tables
- **Met:** Every chart reads a named metric
- **Exceeded:** Dashboard build checked in CI on every pull request

### G3. Answer plain-English questions by having an LLM pick metrics and dimensions, not write raw SQL

- **Evidence:** Tool code mapping a question to metric, dimensions and filters; tests/test_ask.py
- **Partial:** LLM writes SQL that mentions metrics
- **Met:** LLM only chooses from listed metrics and dimensions; queries run through the layer
- **Exceeded:** Exposed through your MCP server

### G4. Compare that against unrestricted text-to-SQL on 20 questions (needs a real run)

- **Evidence:** eval/questions.csv (20 with answers); results/semantic/DATE-compare.csv
- **Partial:** Fewer than 20 questions
- **Met:** Both routes scored on 20 questions
- **Exceeded:** Failure categories analysed in README

## Learning goals

- Metric definitions and governance
- BI-as-code workflows in Git
- Grounding text-to-SQL in a semantic layer

## Milestones

### M1. Models

Reuse the ELT project's marts, or load a sample like the jaffle-shop data.

**Finished when:** dbt build passes, with its output in results/runs/, using marts from the ELT project or the jaffle-shop sample.

### M2. Metrics

Semantic models and metrics in dbt MetricFlow, or a Cube data model.

**Finished when:** results/semantic/DATE-validate.txt shows mf validate-configs passing, plus one mf query result.

### M3. Dashboards

Evidence.dev pages that query the metrics; review dashboards in pull requests.

**Finished when:** dashboards/ builds locally, with each chart reading a named metric.

### M4. Ask in English

An LLM tool that maps a question to metric + group-by + filter, run through the layer.

**Finished when:** tests/test_ask.py maps sample questions to metric, dimensions and filters.

### M5. Evaluate

20 questions with known answers: semantic-layer route vs raw text-to-SQL.

**Finished when:** results/semantic/DATE-compare.csv scores both routes on 20 questions with stored expected answers.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js semantic ../semantic-project
cd ../semantic-project && git init
```

1. Install MetricFlow for dbt Core with DuckDB.

```
uv add "dbt-metricflow[duckdb]"
```

2. Add a semantic model and a metric to your dbt project (YAML). MetricFlow also needs a time spine model (see the time spine docs), or validation fails. Then query it.

```
uv run mf validate-configs
uv run mf query --metrics revenue --group-by metric_time__month
```

3. Create an Evidence project for dashboards.

```
npx degit evidence-dev/template dashboards
cd dashboards && npm install && npm run dev
```

4. Expose 'list metrics' and 'query metric' as tools through your MCP server project.

**Stretch:** Expose the semantic layer to an assistant through your MCP server.

## Done when

- **D1.** Every dashboard number comes from a named metric  
  _Evidence:_ Search of dashboards/ shows no raw-table queries; each chart names a metric
- **D2.** The LLM route answers more of your 20 questions correctly than raw text-to-SQL, or you know why not _(needs a real run)_  
  _Evidence:_ results/semantic/ comparison file and README explanation
- **D3.** Dashboard changes are reviewed as code  
  _Evidence:_ CI workflow building dashboards/ on pull requests, or a reviewed dashboard pull request linked in PROGRESS.md

## Pitfalls and misconceptions

- **Metrics duplicated in dashboards.** Symptom in code: SUM() and CASE logic inside dashboard SQL
- **Missing time spine.** Symptom in code: mf validate-configs errors about the time spine
- **Letting the LLM free-write SQL.** Symptom in code: The tool prompt includes table schemas and asks for SQL
- **Scoring by eye.** Symptom in code: No expected answers stored for the 20 questions

## Check your understanding

1. Why is a semantic layer safer than text-to-SQL for an LLM?
2. What is a time spine for?
3. How would you handle a question your metrics can't answer?
4. Where should the definition of active user live, and who owns it?

## Reading

### Start here

- [About MetricFlow (dbt docs)](https://docs.getdbt.com/docs/build/about-metricflow): Semantic models, measures and metrics. _Covers: M2, metrics, semantic models_
- [The missing piece of the modern data stack (Benn Stancil)](https://benn.substack.com/p/metrics-layer): The essay that started the metrics-layer debate. _Covers: M2, why a metrics layer_

### Go deeper

- [BIRD text-to-SQL benchmark](https://bird-bench.github.io): How hard realistic text-to-SQL really is. _Covers: M5, text-to-SQL difficulty_

### Tools and docs

- [MetricFlow time spine](https://docs.getdbt.com/docs/build/metricflow-time-spine): Required model for MetricFlow. _Covers: M2, time spine_
- [jaffle-shop sample project](https://github.com/dbt-labs/jaffle-shop): Sample data if you skip the ELT project. _Covers: M1, sample data_
- [Cube](https://cube.dev/docs): Alternative semantic layer with APIs. _Covers: M2, alternative layer_
- [Evidence](https://docs.evidence.dev): BI as code in Markdown and SQL. _Covers: M3, BI as code_
- [Apache Superset](https://superset.apache.org/docs/intro): Classic open-source BI. _Covers: M3, alternative BI_

Learning path: Modern data platform (previous: catalog, next: none).

Repo conventions: see conventions.md.
