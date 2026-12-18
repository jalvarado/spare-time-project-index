# Repo conventions (spec 1.2)

## Set up a repo

Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js <id> ../<id>-project
cd ../<id>-project && git init
```

## Layout

| Path | Purpose |
|---|---|
| `project.yaml` | Project id file at the repo root. Fields: id (the project id from this index, e.g. rag), title, spec_version (the spec this repo follows), started (date), current_milestone (M1–M5), status (active, paused, done). |
| `README.md` | Sections, in order: Overview, Architecture (a diagram or C4 view), How to run, Results (numbers, each linked to a file in results/), What I'd change. |
| `docs/stack.md` | Record of tool choices: one row per tool with name, version, what it's used for, alternatives considered and why this one. Update it when a tool is added or swapped. |
| `docs/adr/NNNN-short-title.md` | Architecture decision records, numbered from 0001: context, decision, consequences, status. One per significant decision; never rewrite an accepted ADR, supersede it. |
| `docs/spec/` | The project's spec and these conventions, copied in when the repo was set up, so the work can be checked against the version it started from. |
| `docs/templates/` | Blank ADR, run log and .meta.json to copy when you write a real one. Templates never count as evidence. |
| `docs/` | Other project documents a guide names (threat-model.md, slo.md, compare.md, recommendation.md, postmortems/DATE.md) live directly under docs/. |
| `results/` | Outputs from real runs only, grouped by topic (results/retrieval/, results/load/ and so on), named YYYY-MM-DD-what.ext. results/README.md indexes every file. See “Results files” below. |
| `results/runs/` | One run log per run, drill or CI excerpt (YYYY-MM-DD-what.md, with raw .log files next to it when output is long). See “Run logs” below. |
| `results/captures/` | Screenshots of UIs and dashboards, only when no text or JSON export exists. Each image has a .meta.json file next to it with the usual header and one sentence saying what it shows. |
| `eval/` | Hand-made evaluation data: questions, labels, golden cases, qrels. Small enough for Git. |
| `dataset/` | Small training datasets (under about 10 MB) with a README.md dataset card. |
| `data/` | Ignored by Git: large, downloaded or private data. data/MANIFEST.md (committed through a .gitignore exception) lists each file with its source, size and hash. |
| `tests/` | Automated tests. Tests that use stubs or fakes say so in their name or docstring. |
| `.github/workflows/` | CI. Anything a goal says runs in CI lives here. |
| `Project folders` | Folders a guide names for its own code and config (services/, pipelines/, infra/, load/, plans/, pacts/, schemas/, sql/, grafana/, redteam/ and so on) sit at the repo root. README How to run says what each one is for. |
| `PROGRESS.md` | Progress and stuck log, newest entry first. Each entry: date, milestone, what changed (with commit or file links), evidence added, and a Stuck section if blocked (what was tried, exact error, what would unblock it). |
| `PENDING_RUNS.md` | Commands that need a real environment (Docker, Ollama, GPU, cloud) and haven't been run yet. Each entry gives the command, the results file it should produce, the rubric ids it would satisfy (for example G3, D2) and who should run it. Empty or absent when nothing is pending. |
| `.env.example` | Every environment variable the project reads, with dummy values. Real .env files and keys are never committed. |

## Results files

Every results file starts with a header, or has a .meta.json file next to it, giving the command that produced it, the commit SHA, the date and time, who ran it (person or agent), the environment (OS, key tool and model versions) and the evidence level. Logs, images and anything that can't take a header line use the .meta.json file.

1. Only output from real runs goes in results/. Stubbed outputs stay in tests/ (fixtures or temporary folders), and runs that haven't happened yet live in PENDING_RUNS.md. The level field in a results file's metadata is therefore always run.
2. Every data file (CSV, JSON, JSONL, Parquet) is written by a committed script or command. Nobody types or edits numbers by hand. Hand-written Markdown in results/ (drill records, run logs) quotes the raw output it relies on.
3. Name files results/<topic>/YYYY-MM-DD-what.ext in lowercase with hyphens, using the UTC date of the run. Add -2, -3 for more runs on the same day.
4. Never overwrite or delete a result. A re-run gets a new file, and results/README.md marks the old one superseded, saying why.
5. Every file has a metadata header or a <file>.meta.json next to it (example below). Data files, logs and images always use the .meta.json file. Record seeds, model names with their tag or digest, the input data's version or hash and the hardware.
6. CSV: one header row, one row per measurement, units in column names (latency_ms, size_mb, cost_usd), no blank or summary rows. JSON is pretty-printed. Timestamps are ISO 8601 in UTC. Store raw, unrounded numbers; round only in README.
7. Repeated runs: each repeat is its own row with a run_index column. Medians, percentiles and other summaries come from a script, written to a separate file or columns, never worked out by hand.
8. Keep failed and partial runs (out of memory, timeout, crash) with outcome failed and the error message. Don't re-run until a good number appears and drop the rest: results/README.md says how many attempts were made.
9. results/README.md has one row per file: path, what it shows, the command, the rubric ids it supports (G2, D1), who ran it and status (current or superseded).
10. Every number in README Results links to the results file (and row or key) it came from.
11. Keep each file under about 1 MB and results/ under about 20 MB. Larger raw output goes in data/ (ignored), listed in data/MANIFEST.md with its hash, with a summary in results/.
12. Before committing, replace secrets, tokens, personal data and private hostnames with [REDACTED:kind]. Change nothing else.

Example `.meta.json`:

```json
{
  "file": "results/retrieval/2026-03-14-grid.csv",
  "command": "uv run python scripts/eval_retrieval.py --config configs/grid.yaml",
  "commit": "3f2c9ab",
  "dirty": false,
  "started_utc": "2026-03-14T10:02:11Z",
  "finished_utc": "2026-03-14T10:19:47Z",
  "run_by": "person",
  "level": "run",
  "outcome": "ok",
  "rubric_ids": [
    "G3",
    "D1"
  ],
  "environment": {
    "os": "<os and version>",
    "hardware": "<cpu, ram, gpu>",
    "python": "<version>",
    "tools": {
      "<tool>": "<version>"
    },
    "models": {
      "<role>": "<name:tag or digest>"
    }
  },
  "inputs": {
    "eval/questions.csv": "sha256:<hash>"
  },
  "seed": 42,
  "notes": ""
}
```

## Run logs (results/runs/)

1. One run log per run, drill, failover test, game day or copied CI result: results/runs/YYYY-MM-DD-what.md, following the template below. Long raw output goes in a .log file next to it, with its own .meta.json.
2. Give every step a UTC timestamp, so durations (resume time, failover time, time to healthy) can be read straight from the log.
3. Write down the expected outcome before the run, then the actual outcome (pass, fail or partial) and why.
4. Quote raw output verbatim in fenced code blocks. To shorten it, keep the start, the lines around each event and the end, and mark every cut as [... N lines trimmed ...]. Never reorder, reword or fix up lines.
5. For CI evidence, copy the relevant part of the job log into results/runs/YYYY-MM-DD-ci-what.log, and record the run URL, workflow name and commit SHA in its .meta.json.
6. run_by says who executed the run: person or agent. An agent never writes a run log for a run it didn't execute. When the person ran it, an agent may format the log but must not change the output.
7. Link each run log from its PROGRESS.md entry, and remove the matching PENDING_RUNS.md entry in the same commit.

Template:

````markdown
# <What was run> (YYYY-MM-DD)

- Rubric ids: G3, D2
- Run by: person | agent
- Commit: <sha> (clean | dirty)
- Environment: <os, hardware, key tool and model versions>
- Command(s): `<exact command>`

## Expected
<What should happen, written before the run.>

## Steps
| Time (UTC) | Step | Command or action |
|---|---|---|
| 10:02:11 | Start load | `k6 run load/checkout.js` |
| 10:05:40 | Kill worker | `docker compose kill worker` |

## Raw output
```
<verbatim output, trimmed only with [... N lines trimmed ...]>
```

## Outcome
pass | fail | partial: <one or two sentences comparing with Expected>

## Follow-ups
- <issues found, PENDING_RUNS entries cleared or added>
````

## Evidence levels

- **run**: Produced by actually running the code in a real environment; raw output committed.
- **stubbed**: Produced by tests or scripts with stubbed models, fake services or fixtures. Proves logic, not runtime behaviour.
- **static**: Code, config or documents exist and were reviewed, but nothing was executed.
- **pending**: Listed in PENDING_RUNS.md, waiting for someone with the right environment.

## Rating rules

- Rate each goal as Not started, Partial, Met or Exceeded. Exceeded requires everything in Met.
- Not started means none of the goal's own evidence exists. Shared files such as README.md or PROGRESS.md don't count unless the evidence names a section in them.
- Goals and done-when items marked “needs a real run” need at least one results file at evidence level run. Until it's committed, rate them “Partial (pending run)” at most, even if the code and stubbed tests are complete.
- Where a goal sets a number (a threshold, a count, a percentage), Met needs that number in a committed results file, not in prose.
- Evidence that lives outside the repo (CI runs, pull requests, a Pact Broker, a cloud console, a UI) counts only when a log excerpt or export is copied into results/ and the original is linked from PROGRESS.md.
- When an item depends on another project that doesn't exist yet, use the stand-in the guide names and record it in docs/stack.md, or mark the item not applicable in PROGRESS.md. A missing dependency never counts as a failure.

## When a run isn't possible

1. Never write, estimate or simulate numbers into results/. A results file must come from a script in the repo, with its header filled in.
2. If Docker, Ollama, a GPU, a cloud account or network access is unavailable, write and test the code with stubs, mark that evidence as stubbed, and add the real command to PENDING_RUNS.md with the results file it should produce.
3. Record the block in PROGRESS.md under Stuck, with the exact error or missing tool.
4. Stubbed tests may prove logic (budgets stop, validation rejects, retries back off) but never count as evidence for latency, cost, accuracy, failover or anything else measured at runtime.
5. Don't install system software, change cloud resources or spend money to get around a block; ask the person instead.
6. Never commit secrets, real personal data or third-party documents you don't have the right to share; use .env.example, synthetic data or a manifest that points to private files.
7. A CI result counts as evidence only through a copied log excerpt in results/runs/ and a link to the run in PROGRESS.md.
8. When a person runs a pending command and commits its output, they remove the entry from PENDING_RUNS.md and note it in PROGRESS.md.

## Red-team project: review only, don't attack

- Agents work on the red-team project in review-only mode: they may read code, write the threat model, write payload fixtures and the attack harness, implement defences and run unit tests with stubbed models.
- Agents must not execute attacks: no running red_team(), garak, PyRIT or similar scans, and no sending payloads to any live model, app or service, including the person's own.
- Tests that use the payload fixtures run against a stubbed model only, in CI and locally. Agents must not run them, or any quality eval that includes payloads, against a real model, including the person's local one.
- For manual attacks, agents write the payloads; the person tries them by hand and records in redteam/payloads/README.md which ones worked.
- Payloads use reserved placeholder domains (attacker.example, *.invalid) and never real exfiltration endpoints.
- Only the person runs attack scans, only against apps they own and run locally, and commits the saved results with evidence level run.
- Agents never target or probe third-party systems, hosted model providers' safety systems or anything outside the project repo.
