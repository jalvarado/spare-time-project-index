# LLM evaluation harness

- **id:** `evals` · **spec:** 1.2
- **Area:** AI & LLM apps · **Level:** Intermediate · **Time:** 2 weekends · **Cost:** $0–10 API
- **Technologies:** DeepEval, pytest, G-Eval, GitHub Actions, LLM-as-judge

Build golden datasets and automated checks so prompt or model changes are tested like code, run in CI on every PR.

## Why

Teams shipping LLM features are bottlenecked on knowing whether a change made things better. Building an eval harness teaches you to turn fuzzy quality into numbers, and it's the skill most often missing in AI teams.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. A versioned golden dataset of 50+ cases for one real task (for example your RAG app or a classifier)

- **Evidence:** eval/cases.csv in Git with 50+ rows and a source column; eval/README.md on how cases were collected
- **Partial:** Fewer than 50 cases, or mostly synthetic
- **Met:** 50+ labelled cases from real inputs, versioned
- **Exceeded:** 100+ cases with a held-out slice and documented category coverage

### G2. Deterministic checks (contains, JSON schema, regex) plus model-graded rubrics

- **Evidence:** tests/test_*.py with plain asserts plus at least one GEval or built-in DeepEval metric
- **Partial:** Only one kind of check
- **Met:** Deterministic checks run before model-graded ones on every case
- **Exceeded:** Several rubrics with thresholds justified in an ADR

### G3. A CI job that runs on every pull request and fails on regression (needs a real run)

- **Evidence:** .github/workflows/evals.yml running deepeval test run on a CI subset (eval/ci_subset.csv, about 10 cases) with a small or hosted judge; results/runs/ log of a failing run on a planted worse prompt
- **Partial:** Workflow exists but is run by hand
- **Met:** Runs on every pull request and has failed on a planted regression
- **Exceeded:** Posts a score summary to the pull request

### G4. A measured comparison of two models or prompts on quality, latency and cost (needs a real run)

- **Evidence:** results/compare/DATE-models.csv with accuracy, p50/p95 latency and cost per 1,000 calls; the script that made it
- **Partial:** Quality only, or a single option
- **Met:** Two or more models or prompts on all three measures
- **Exceeded:** Three or more options and a cost-per-correct-answer chart in README

## Learning goals

- Designing eval sets and rubrics
- Judge-model bias and agreement with humans
- Regression testing for non-deterministic systems

## Milestones

### M1. Pick a task and collect cases

Start from real inputs. Label expected outputs or grading criteria by hand; 50 good cases beat 500 synthetic ones.

**Finished when:** eval/cases.csv has 50+ labelled rows, and eval/README.md explains where they came from.

### M2. Cheap checks first

Assertions that need no model: format, required fields, banned phrases, length.

**Finished when:** tests/test_deterministic.py runs with no model calls and fails on at least one known-bad output.

### M3. Model-graded checks

G-Eval rubrics and DeepEval's built-in metrics, graded by a judge model. Hand-grade 30 outputs and measure how often the judge agrees with you.

**Finished when:** A model-graded metric runs in tests/, and results/judge/ holds 30+ hand grades for the agreement check.

### M4. Automate

Run deepeval test run in GitHub Actions; fail the pull request when any metric drops below its threshold. An 8B judge on a CPU runner is slow, so run a small subset (about 10 cases) in CI with a small or hosted judge, and the full suite locally.

**Finished when:** results/runs/DATE-regression.log holds the failed CI run on a planted regression and the passing run after the revert, both linked in PROGRESS.md.

### M5. Compare

Run the suite across models and prompts; chart accuracy against cost per 1,000 calls.

**Finished when:** results/compare/DATE-models.csv covers quality, latency and cost for at least two options.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js evals ../evals-project
cd ../evals-project && git init
```

1. Create the project and install DeepEval with pytest.

```
uv init
uv add deepeval pytest ollama
```

2. Pull a judge model. A local one through Ollama costs nothing; a stronger hosted judge usually agrees with your own grading more often. The test file passes the judge to each metric explicitly, so it also works in CI without extra setup.

```
ollama pull llama3.1:8b
```

3. Keep the cases in cases.csv under version control.

```
ticket,expected
I was charged twice this month,billing
How do I export my data to CSV?,how-to
The app crashes when I upload a photo,bug
```

4. Write test_classifier.py: a cheap deterministic check first, then a G-Eval rubric graded by the judge. For an exact label the plain assert is enough on its own; the rubric shows the pattern you'll need for free-text outputs such as RAG answers.

```
import csv, ollama, pytest
from deepeval import assert_test
from deepeval.metrics import GEval
from deepeval.models import OllamaModel
from deepeval.test_case import LLMTestCase, SingleTurnParams

PROMPT = "Classify this support ticket as billing, bug or how-to. Reply with one word.\n\n{ticket}"
CASES = list(csv.DictReader(open("cases.csv")))

def classify(ticket: str, model: str = "llama3.1:8b") -> str:
    r = ollama.chat(model=model, messages=[{"role": "user", "content": PROMPT.format(ticket=ticket)}])
    return r["message"]["content"].strip().lower()

judge = OllamaModel(model="llama3.1:8b")

correct_label = GEval(
    name="Correct label",
    criteria="The actual output names the same category as the expected output and nothing else.",
    evaluation_params=[SingleTurnParams.ACTUAL_OUTPUT, SingleTurnParams.EXPECTED_OUTPUT],
    threshold=0.7,
    model=judge,
)

@pytest.mark.parametrize("case", CASES, ids=lambda c: c["ticket"][:30])
def test_label(case):
    output = classify(case["ticket"])
    assert output in {"billing", "bug", "how-to"}  # no judge needed
    assert_test(LLMTestCase(input=case["ticket"], actual_output=output,
                            expected_output=case["expected"]), [correct_label])
```

5. Run the suite. The same command goes in a GitHub Actions job, where any case below its threshold fails the pull request.

```
uv run deepeval test run test_classifier.py
```

6. To compare models, parametrize the model name as well and log the score, latency and cost of each run. For the RAG project, swap G-Eval for DeepEval's FaithfulnessMetric and AnswerRelevancyMetric. Hand-grade 30 outputs to measure how often the judge agrees with you.

**Stretch:** Compare a local 8B model with a hosted frontier model on cost per correct answer.

## Done when

- **D1.** A pull request that makes the prompt worse fails CI _(needs a real run)_  
  _Evidence:_ Link in PROGRESS.md to the failed CI run, or results/runs/DATE-regression.log, for the planted worse prompt
- **D2.** You know your judge's agreement rate with your own grading _(needs a real run)_  
  _Evidence:_ results/judge/DATE-agreement.csv with 30+ hand grades beside judge grades and the agreement rate (aim for 80%+)
- **D3.** You can say which model is cheapest per correct answer for this task _(needs a real run)_  
  _Evidence:_ results/compare/ file and a README Results sentence naming the cheapest model per correct answer

## Pitfalls and misconceptions

- **Judging with the model under test.** Symptom in code: The metric's OllamaModel uses the same model name as classify(); scores look suspiciously high
- **Cases written to match current outputs.** Symptom in code: Expected values copied from a recent run; every prompt change fails the same cases
- **Thresholds picked without calibration.** Symptom in code: threshold=0.5 everywhere and no file in results/judge/
- **Flaky results blamed on the prompt.** Symptom in code: Temperature unset; the same commit passes and fails in CI
- **Calibrating the judge on the cases it's scored on.** Symptom in code: Rubric wording tuned on the same hand-graded outputs used to report agreement

## Check your understanding

1. Why run deterministic checks before model-graded ones?
2. Your judge agrees with you 65% of the time. What do you change first?
3. How would you notice that your eval set no longer reflects real inputs?
4. Why is cost per correct answer a better comparison than cost per call?

## Reading

### Start here

- [Your AI product needs evals (Hamel Husain)](https://hamel.dev/blog/posts/evals/): The case for evals and a practical workflow. _Covers: M1, M3, eval workflow_
- [Patterns for building LLM-based systems (Eugene Yan)](https://eugeneyan.com/writing/llm-patterns/): Evals, RAG, guardrails and more in one long read. _Covers: M2, M3, eval patterns_
- [Create strong empirical evaluations (Claude docs)](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests): Designing test cases and graders. _Covers: M1, M2, test case design_

### Go deeper

- [Who Validates the Validators? (Shankar et al., 2024)](https://arxiv.org/abs/2404.12272): Aligning LLM judges with human grading. _Covers: M3, judge alignment_
- [Judging LLM-as-a-Judge (Zheng et al., 2023)](https://arxiv.org/abs/2306.05685): Judge biases: position, verbosity, self-preference. _Covers: M3, judge bias_
- [G-Eval (Liu et al., 2023)](https://arxiv.org/abs/2303.16634): The rubric-plus-reasoning method behind DeepEval's GEval metric. _Covers: M3, G-Eval_

### Tools and docs

- [pytest parametrize](https://docs.pytest.org/en/stable/how-to/parametrize.html): One test per case from your CSV. _Covers: M2, parametrized tests_
- [GitHub Actions](https://docs.github.com/en/actions): Running the suite on every pull request. _Covers: M4, CI_
- [DeepEval docs](https://deepeval.com/docs/getting-started): Test cases, metrics, datasets and CI. _Covers: M2, M3, M4, metrics, test runs_
- [DeepEval on GitHub](https://github.com/confident-ai/deepeval): Source, examples and the metric list. _Covers: M3, metric list_

Learning path: AI engineer (previous: search, next: llmops).

Repo conventions: see conventions.md.
