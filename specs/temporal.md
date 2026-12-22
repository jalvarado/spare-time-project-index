# Durable workflows with Temporal

- **id:** `temporal` · **spec:** 1.2
- **Area:** Software architecture · **Level:** Intermediate · **Time:** 2 weekends · **Cost:** $0
- **Technologies:** Temporal, Python / Go / TypeScript SDK, Postgres

Model a long-running process (order fulfilment, a data backfill, a user onboarding) as code that survives crashes and deploys.

## Why

Long-running processes with retries, timeouts and compensation are usually built from queues, cron jobs and status columns, and they break in subtle ways. Durable execution makes that logic plain code, and learning it changes how you design workflows.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. An order-fulfilment (or data backfill) workflow with 4–6 activities

- **Evidence:** workflows/ and activities/ code; worker; tests with the Temporal test environment
- **Partial:** Fewer than 4 activities
- **Met:** A 4–6 activity workflow that completes end to end
- **Exceeded:** Child workflows or continue-as-new for long histories

### G2. Retries, timeouts and a compensation path when a step fails permanently

- **Evidence:** Retry policies and timeouts in code; tests/test_compensation.py forcing a permanent failure
- **Partial:** Retries only
- **Met:** Timeouts and retries on every activity, and compensation on permanent failure, tested
- **Exceeded:** Non-retryable error types modelled explicitly

### G3. Signals and queries to interact with running workflows, and a timer that waits days

- **Evidence:** Signal and query handlers; a timer; tests/test_interaction.py using time skipping
- **Partial:** One of signal, query or timer
- **Met:** Cancel signal, status query and a multi-day timer, tested with time skipping
- **Exceeded:** Updates (validated signals) as well

### G4. Safe deployment of a changed workflow while old runs are in flight (needs a real run)

- **Evidence:** Versioning or patching in code; results/runs/DATE-versioning.md with old and new runs
- **Partial:** Change deployed without versioning
- **Met:** An old run finishes on old logic after a new version deploys
- **Exceeded:** Replay tests in CI against saved histories

## Learning goals

- Workflow-as-code and determinism
- Retries, timeouts and compensations
- Versioning running workflows

## Milestones

### M1. Hello workflow

Dev server, one workflow, one activity, a worker.

**Finished when:** README How to run starts the dev server and worker, and the hello-workflow test passes.

### M2. Real flow

Reserve stock, charge card, ship, notify. Each step is an activity with a retry policy. Kill the worker mid-run, restart it and watch the order finish.

**Finished when:** The workflow completes end to end in tests, and results/runs/DATE-worker-kill.md shows a run finishing after a worker restart.

### M3. Compensation

Refund and release stock when shipping fails.

**Finished when:** tests/test_compensation.py forces a permanent shipping failure and asserts refund and stock release.

### M4. Interaction

Signal to cancel, query for status, a timer for 'ship within 3 days'.

**Finished when:** tests/test_interaction.py covers the cancel signal, status query and a 3-day timer using time skipping.

### M5. Versioning

Change the workflow with runs in progress; use versioning or patching.

**Finished when:** results/runs/DATE-versioning.md shows an old run finishing on old logic after the new version deployed.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js temporal ../temporal-project
cd ../temporal-project && git init
```

1. Install the Temporal CLI (brew install temporal, or the script below, which puts it in ~/.temporalio/bin) and run the dev server. The web UI is at http://localhost:8233.

```
curl -sSf https://temporal.download/cli.sh | sh
export PATH="$HOME/.temporalio/bin:$PATH"
temporal server start-dev
```

2. Install the Python SDK (or Go, Java, TypeScript, .NET).

```
uv init
uv add temporalio
```

3. Start from the official samples.

```
git clone https://github.com/temporalio/samples-python.git
```

4. Write the workflow as ordinary code and keep all I/O in activities (reserve_stock and friends are @activity.defn functions you write).

```
from datetime import timedelta
from temporalio import workflow
from temporalio.exceptions import ActivityError

@workflow.defn
class Fulfil:
    @workflow.run
    async def run(self, order_id: str) -> str:
        opts = dict(start_to_close_timeout=timedelta(seconds=30))
        await workflow.execute_activity(reserve_stock, order_id, **opts)
        try:
            await workflow.execute_activity(charge_card, order_id, **opts)
        except ActivityError:
            await workflow.execute_activity(release_stock, order_id, **opts)
            raise
        return "done"
```

**Stretch:** Compare the same flow built on a queue plus a state table.

## Done when

- **D1.** Killing the worker mid-workflow and restarting finishes the order _(needs a real run)_  
  _Evidence:_ results/runs/DATE-worker-kill.md with the workflow id and final state
- **D2.** A permanent failure triggers compensation every time  
  _Evidence:_ tests/test_compensation.py
- **D3.** You deployed a workflow change without breaking runs in flight _(needs a real run)_  
  _Evidence:_ results/runs/ versioning record

## Pitfalls and misconceptions

- **Non-determinism in workflow code.** Symptom in code: datetime.now(), random or network calls inside workflow functions
- **No timeouts.** Symptom in code: Activities without start_to_close_timeout
- **Huge payloads in history.** Symptom in code: Whole documents passed as activity arguments
- **Unversioned changes.** Symptom in code: Workflow logic edited with runs in flight and no patch or version

## Check your understanding

1. Why must workflow code be deterministic?
2. What's the difference between a retryable and non-retryable failure?
3. How does Temporal resume a workflow after a worker crash?
4. How do you change workflow code safely while old runs exist?

## Reading

### Start here

- [Temporal documentation](https://docs.temporal.io): Concepts: workflows, activities, workers. _Covers: M1, M2, concepts_
- [Temporal courses](https://learn.temporal.io): Free self-paced courses. _Covers: M1, courses_

### Go deeper

- [Sagas (Garcia-Molina and Salem, 1987)](https://www.cs.cornell.edu/andru/cs711/2002fa/reading/sagas.pdf): Compensating transactions. _Covers: M3, compensation_

### Tools and docs

- [Temporal Python SDK guide](https://docs.temporal.io/develop/python): Signals, queries, timers and versioning. _Covers: M2, M4, M5, SDK features, versioning_
- [Python samples](https://github.com/temporalio/samples-python): Working examples to copy. _Covers: M1, M2, examples_
- [Temporal CLI](https://docs.temporal.io/cli): Dev server and workflow commands. _Covers: M1, dev server_

Learning path: Architect's track (previous: contracts, next: tenant).

Repo conventions: see conventions.md.
