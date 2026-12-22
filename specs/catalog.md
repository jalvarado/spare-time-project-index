# Data catalog with end-to-end lineage

- **id:** `catalog` · **spec:** 1.2
- **Area:** Data engineering · **Level:** Intermediate · **Time:** 2 weekends · **Cost:** $0 (needs ~8 GB RAM)
- **Technologies:** OpenLineage, Marquez, OpenMetadata, Dagster, dbt

Wire lineage events from your pipelines into a catalog so you can trace any dashboard number back to its source.

## Why

When a number looks wrong, lineage is how you find out why. Wiring lineage into a catalog teaches metadata standards and makes impact analysis a habit.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. Emit OpenLineage events from dbt and Dagster (or Airflow) runs (needs a real run)

- **Evidence:** dbt-ol run logs; orchestrator lineage config; results/lineage/DATE-events.json sample
- **Partial:** dbt only
- **Met:** Events from dbt and the orchestrator
- **Exceeded:** Custom events from your own scripts with the Python client

### G2. See column-level lineage from source to dashboard in Marquez or OpenMetadata (needs a real run)

- **Evidence:** Column-level facets in results/lineage/ events; an export from the lineage API of one column's path
- **Partial:** Table-level lineage only
- **Met:** Column-level lineage from source to mart
- **Exceeded:** Lineage through to dashboards

### G3. Add owners, descriptions and glossary terms to key tables

- **Evidence:** Owners, descriptions and glossary terms in metadata/*.yml (or dbt meta); optional OpenMetadata export in results/
- **Partial:** A few descriptions
- **Met:** Every key table has owner, description and glossary terms
- **Exceeded:** Ownership checked in CI

### G4. A CI check that lists downstream assets affected by a pull request (needs a real run)

- **Evidence:** .github/workflows/ impact job; script querying the lineage API
- **Partial:** Script runs by hand
- **Met:** Pull requests get a list of affected downstream assets
- **Exceeded:** Merges blocked for unowned or critical downstream assets

## Learning goals

- Metadata models and lineage graphs
- Ownership, glossary and discoverability
- Impact analysis before changes

## Milestones

### M1. Run Marquez

The reference OpenLineage backend with its UI.

**Finished when:** README How to run starts Marquez, and results/lineage/DATE-marquez-api.json (from its API) lists the example namespaces.

### M2. Emit from dbt

Wrap dbt with dbt-ol so each run emits lineage, including column-level facets.

**Finished when:** results/lineage/DATE-events.json holds events from a dbt-ol run, including a columnLineage facet.

### M3. Emit from the orchestrator

Airflow has a maintained OpenLineage provider; for Dagster, check the current state of its OpenLineage integration before relying on it, or emit events yourself with the OpenLineage Python client.

**Finished when:** results/lineage/ holds an event from an orchestrator run, in the same namespace as dbt's events.

### M4. Catalog metadata

Write owners, descriptions and glossary terms for key tables as YAML in the repo (dbt meta works); optionally load them into OpenMetadata for search.

**Finished when:** metadata/*.yml (or dbt meta in models/) gives every key table an owner, description and glossary terms.

### M5. Impact analysis

Query the lineage API in CI and comment on PRs with affected assets.

**Finished when:** The impact job in .github/workflows/ runs on pull requests, and results/runs/ holds a log of its comment for a changed model.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js catalog ../catalog-project
cd ../catalog-project && git init
```

1. Start Marquez (API on port 5000, UI on port 3000). On macOS, port 5000 is taken by AirPlay Receiver: turn it off in System Settings or change the port in Marquez's compose file.

```
git clone https://github.com/MarquezProject/marquez.git
cd marquez && ./docker/up.sh
```

2. Install the dbt integration in your ELT project.

```
uv add openlineage-dbt
```

3. Run dbt through the wrapper with the backend URL set.

```
OPENLINEAGE_URL=http://localhost:5000 OPENLINEAGE_NAMESPACE=elt uv run dbt-ol run
```

4. Open http://localhost:3000 and follow a mart back to its source.

**Stretch:** Block a deploy in CI when a change breaks downstream assets.

## Done when

- **D1.** You can trace any mart column back to its source field _(needs a real run)_  
  _Evidence:_ results/lineage/ lineage-API export tracing one mart column back to its source field
- **D2.** Every key table has an owner  
  _Evidence:_ Owner field for every key table in metadata/*.yml, and a check listing tables without owners that returns none
- **D3.** Pull requests show what they affect downstream _(needs a real run)_  
  _Evidence:_ results/runs/ log of the impact comment on a pull request, with the pull request linked in PROGRESS.md

## Pitfalls and misconceptions

- **Namespaces that don't match.** Symptom in code: Different OPENLINEAGE_NAMESPACE values, so the same dataset appears twice
- **Port 5000 taken on macOS.** Symptom at runtime: Marquez API fails to start or curl reaches AirPlay
- **Ownership as a one-off.** Symptom in code: Owners set in the UI only, with no file in the repo
- **Impact check that lists everything.** Symptom in code: Lineage query walks the entire graph rather than the changed nodes

## Check your understanding

1. What does column-level lineage tell you that table-level lineage doesn't?
2. What is a run, a job and a dataset in OpenLineage?
3. How would you make ownership stay accurate over time?
4. Why run impact analysis before merge rather than after deploy?

## Reading

### Start here

- [OpenLineage docs](https://openlineage.io/docs/): The standard, its facets and integrations. _Covers: M2, M3, OpenLineage model_
- [OpenLineage dbt integration](https://openlineage.io/docs/integrations/dbt): dbt-ol usage. _Covers: M2, dbt integration_

### Go deeper

- [OpenLineage spec](https://github.com/OpenLineage/OpenLineage/tree/main/spec): Run, job and dataset events. _Covers: M2, column-level facets_

### Tools and docs

- [Airflow OpenLineage provider](https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/index.html): Best-supported orchestrator integration. _Covers: M3, orchestrator integration_
- [OpenLineage Python client](https://openlineage.io/docs/client/python): Emitting events yourself. _Covers: M3, custom events_
- [Marquez](https://github.com/MarquezProject/marquez): Reference lineage server. _Covers: M1, M5, lineage API_
- [OpenMetadata](https://docs.open-metadata.org): Full catalog with lineage. _Covers: M4, catalog, ownership_
- [DataHub](https://datahubproject.io/docs/): Alternative catalog. _Covers: M4, alternative catalog_

Learning path: Modern data platform (previous: privacy, next: semantic).

Repo conventions: see conventions.md.
