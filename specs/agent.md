# Research agent with guardrails

- **id:** `agent` · **spec:** 1.2
- **Area:** AI & LLM apps · **Level:** Advanced · **Time:** 3–4 weekends · **Cost:** $5–15 API
- **Technologies:** LangGraph, Claude API, Pydantic, Tavily / SearXNG, SQLite checkpoints

A multi-step agent that plans, searches, reads and writes a briefing, with budgets, retries and a human approval step.

## Why

Agents are where LLM work is heading, and most failures come from loop design, not the model: runaway costs, lost state and no way for a human to step in. Building one with explicit budgets and checkpoints teaches the engineering side.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. A plan → search → read → write loop that produces a cited briefing on a topic (needs a real run)

- **Evidence:** Agent loop code; results/briefings/TOPIC.md with source URLs; tests with a stubbed model
- **Partial:** Loop runs but briefings lack sources
- **Met:** 5+ briefings with a source URL for every claim
- **Exceeded:** Citations checked automatically against fetched page text

### G2. Hard limits on steps, tokens and dollars, with graceful stop

- **Evidence:** Budget settings (max steps, tokens, dollars); tests/test_budget.py with a stub that never stops; cost lines in results/runs/
- **Partial:** Only a step limit
- **Met:** Steps, tokens and dollars capped; a test proves the stop and its reason
- **Exceeded:** Per-tool budgets and a warning before the cap

### G3. Checkpointed state so a crash or a pause resumes where it left off (needs a real run)

- **Evidence:** Checkpointer configured; results/runs/DATE-resume.log showing a kill and resume
- **Partial:** Checkpoints written but resume untested
- **Met:** A killed run resumes from its last completed step, shown in a log
- **Exceeded:** Resume also works across a code change, with a version check

### G4. A human approval step before anything is published or sent

- **Evidence:** Interrupt before the final write; test or transcript showing approve, edit and reject
- **Partial:** Approval prompt exists but can be skipped
- **Met:** Nothing is written or sent without an approval recorded in state
- **Exceeded:** Approvals record who, when and the diff shown

### G5. Traces of every run that you can replay (needs a real run)

- **Evidence:** Trace per run (files or tracing tool links) in results/runs/; a replay script
- **Partial:** Plain logs only
- **Met:** Every run has a trace with each step's input, output and tokens
- **Exceeded:** A past run can be replayed from its trace with stubbed tools

## Learning goals

- Agent loops, planning and tool use
- Cost and step budgets, stop conditions
- Human-in-the-loop and resumable state

## Milestones

### M1. Plain loop first

Write the tool-use loop yourself with the model API: one search tool, one fetch tool, a stop condition.

**Finished when:** tests/test_loop.py runs the hand-written loop to completion on one topic with a stubbed model and checks it stops on its own; results/briefings/ holds one briefing from a real model.

### M2. Budgets and errors

Count tokens and cost per step, cap steps, retry tool errors, report why it stopped, and write a trace of every step (input, output, tokens) for each run.

**Finished when:** tests/test_budget.py passes, each run in results/runs/ ends with its cost and stop reason, and each run has a trace with every step's input, output and tokens.

### M3. Graph and state

Port to LangGraph with a checkpointer so runs pause and resume.

**Finished when:** The LangGraph version passes the same tests, and results/runs/DATE-resume.log shows a killed run resuming from its last completed step.

### M4. Human in the loop

Interrupt before the final write; approve, edit or reject.

**Finished when:** tests/test_approval.py shows the final write blocked until approval, and covers the approve, edit and reject paths.

### M5. Evaluate

10 topics, grade briefings with your eval harness; compare against a single-prompt baseline.

**Finished when:** results/eval/DATE-agent-vs-baseline.csv grades 10+ topics for both the agent and the single-prompt baseline, with README analysis.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js agent ../agent-project
cd ../agent-project && git init
```

1. Read Building effective agents first; it will stop you over-engineering.

2. Set up the project and a search backend (SearXNG locally, or a search API key).

```
uv init
uv add anthropic langgraph langgraph-checkpoint-sqlite httpx trafilatura
docker run -d -p 8888:8080 searxng/searxng
```

3. SearXNG only returns HTML by default. Enable JSON in its settings.yml (search → formats: [html, json]) and restart, so the agent can call /search?q=...&format=json.

4. Write the loop by hand first: send messages with tool definitions, run each tool_use block, append the tool_result, repeat until the model stops asking for tools or you hit max_steps. Pick a current model id from the models overview page.

```
MAX_STEPS = 12
for step in range(MAX_STEPS):
    resp = client.messages.create(model=MODEL, max_tokens=2000,
                                  tools=TOOLS, messages=messages)
    messages.append({"role": "assistant", "content": resp.content})
    if resp.stop_reason != "tool_use":
        break
    results = [run_tool(b) for b in resp.content if b.type == "tool_use"]
    messages.append({"role": "user", "content": results})
else:
    print("Stopped: step budget reached")
```

5. Log input and output tokens per step from resp.usage and convert them to dollars; print a cost line at the end of every run.

**Stretch:** Run it as a Temporal workflow so crashes resume mid-task.

## Done when

- **D1.** No run can cost more than the budget you set  
  _Evidence:_ tests/test_budget.py passing; no cost line in results/runs/ above the configured maximum
- **D2.** Killing the process mid-run and restarting resumes from the last step _(needs a real run)_  
  _Evidence:_ results/runs/DATE-resume.log with the kill and the resumed step numbers
- **D3.** The agent beats a single-prompt baseline on your graded topics, or you know why it doesn't _(needs a real run)_  
  _Evidence:_ results/eval/DATE-agent-vs-baseline.csv graded with the eval harness (mean rubric score and pass rate per topic), plus README analysis

## Pitfalls and misconceptions

- **Checking the budget after the call.** Symptom in code: Cost compared only after each model call; runs overshoot by one expensive step
- **Tool errors passed back as success.** Symptom in code: except: return '' in tools; the agent loops on empty results
- **Side effects repeated on resume.** Symptom in code: Writes or sends not keyed by step id, so a resumed run repeats them
- **Fetched text treated as instructions.** Symptom in code: Page content pasted into the system prompt or mixed with instructions
- **Framework before fundamentals.** Symptom in code: A LangGraph graph with no hand-written baseline loop or tests

## Check your understanding

1. When is a fixed workflow a better fit than an agent for this task?
2. How do you make a step safe to retry after a crash?
3. What should a stop reason tell the user, and why does it matter for evaluation?
4. Why is fetched web content a security risk for an agent with tools?

## Reading

### Start here

- [Building effective agents (Anthropic)](https://www.anthropic.com/engineering/building-effective-agents): Workflows vs agents, and when each fits. _Covers: M1, M3, workflow vs agent_
- [LLM Powered Autonomous Agents (Lilian Weng)](https://lilianweng.github.io/posts/2023-06-23-agent/): Planning, memory and tool use, surveyed. _Covers: M1, planning, memory_

### Go deeper

- [ReAct (Yao et al., 2022)](https://arxiv.org/abs/2210.03629): Interleaving reasoning and actions. _Covers: M1, reasoning and acting_

### Tools and docs

- [Pydantic](https://docs.pydantic.dev): Typed tool inputs and agent state. _Covers: M3, state and tool schemas_
- [Tavily](https://docs.tavily.com): Hosted search API alternative to SearXNG. _Covers: M1, search tool_
- [Trafilatura](https://trafilatura.readthedocs.io): Extracting readable text from fetched pages. _Covers: M1, page extraction_
- [Tool use with Claude](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview): Tool definitions and the tool-use loop. _Covers: M1, tool-use loop_
- [Models overview](https://platform.claude.com/docs/en/about-claude/models/overview): Current model ids and prices. _Covers: M2, pricing_
- [LangGraph](https://github.com/langchain-ai/langgraph): Graphs, checkpointers, interrupts. _Covers: M3, M4, checkpoints, interrupts_
- [SearXNG](https://docs.searxng.org): Self-hosted metasearch for the search tool. _Covers: M1, search tool_

Learning path: AI engineer (previous: llmops, next: redteam).

Repo conventions: see conventions.md.
