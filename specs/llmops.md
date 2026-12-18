# LLM gateway with tracing and cost tracking

- **id:** `llmops` · **spec:** 1.2
- **Area:** AI & LLM apps · **Level:** Intermediate · **Time:** 1–2 weekends · **Cost:** $0 self-hosted
- **Technologies:** LiteLLM, Langfuse, Arize Phoenix, OpenTelemetry, Redis

Put a proxy in front of every model call in your other projects: tracing, per-project cost, caching and fallback routing.

## Why

Once you have several LLM projects, you need one place to see what they cost, how slow they are and why a particular answer was bad. A gateway with tracing is how teams run LLMs in production.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. All model calls from your projects go through one OpenAI-compatible proxy

- **Evidence:** Proxy config.yaml; each project's client pointing at the proxy; README
- **Partial:** Some projects still call providers directly
- **Met:** Every model-calling project you've built (at least two, or the proxy's test client as a stand-in) goes through the proxy, with no provider keys in app code
- **Exceeded:** Separate virtual keys per project

### G2. Every call traced with prompt, response, latency, tokens and cost, tagged by project (needs a real run)

- **Evidence:** Tracing project with traces; results/traces/DATE-sample.json export
- **Partial:** Traces missing cost or project tag
- **Met:** Every trace has latency, tokens, cost and a project tag
- **Exceeded:** Session ids and prompt versions on traces too

### G3. Fallback from a hosted model to a local one on error or rate limit (needs a real run)

- **Evidence:** Fallback config; results/runs/DATE-failover.log with the hosted key broken
- **Partial:** Configured but untested
- **Met:** Failover shown working with the hosted key broken
- **Exceeded:** Fallback on slow responses too, with an alert

### G4. Response caching and a per-project budget (needs a real run)

- **Evidence:** Cache and budget settings; results/runs/ showing cache hits and a budget rejection
- **Partial:** Only one of caching or budgets
- **Met:** Cache hit rate measured and a budget limit enforced
- **Exceeded:** Semantic caching with its effect on quality measured

## Learning goals

- Observability for LLM apps
- Token accounting and semantic caching
- Fallbacks, rate limits and model routing

## Milestones

### M1. Proxy

LiteLLM proxy with a local Ollama model and one hosted model behind aliases.

**Finished when:** results/runs/DATE-aliases.log shows both model aliases answering through the proxy.

### M2. Tracing

Self-host Langfuse and send traces from the proxy; add project and user tags.

**Finished when:** results/traces/DATE-sample.json holds traces from two projects with their tags.

### M3. Reliability

Retries, timeouts and fallbacks; break the hosted key on purpose and watch it fail over.

**Finished when:** results/runs/DATE-failover.log shows the hosted key broken and the local model answering.

### M4. Cost control

Caching with Redis, virtual keys with budgets per project.

**Finished when:** config.yaml sets caching and per-project budgets, and results/runs/ shows cache hits and a budget rejection.

### M5. Dashboards

Cost per feature, p50 and p95 latency, error rate.

**Finished when:** Dashboard definitions or saved queries for cost per feature, p50 and p95 latency and error rate are in the repo and linked from README.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js llmops ../llmops-project
cd ../llmops-project && git init
```

1. Start Langfuse locally (needs Docker; uses several containers).

```
git clone https://github.com/langfuse/langfuse.git
cd langfuse
docker compose up -d
```

2. Install the LiteLLM proxy.

```
uv tool install "litellm[proxy]"
```

3. Write config.yaml with model aliases, a fallback and the Langfuse callback.

```
model_list:
  - model_name: local
    litellm_params:
      model: ollama/llama3.1:8b
      api_base: http://localhost:11434
  - model_name: smart
    litellm_params:
      model: anthropic/YOUR_MODEL_ID
      api_key: os.environ/ANTHROPIC_API_KEY
router_settings:
  fallbacks: [{"smart": ["local"]}]
litellm_settings:
  success_callback: ["langfuse"]
```

4. Set LANGFUSE_PUBLIC_KEY, LANGFUSE_SECRET_KEY and LANGFUSE_HOST (http://localhost:3000) from a Langfuse project, then start the proxy. If no traces appear, check LiteLLM's Langfuse integration page: the callback name has changed between Langfuse SDK versions (the OpenTelemetry-based one is langfuse_otel).

```
litellm --config config.yaml --port 4000
```

5. Point any OpenAI-compatible client at http://localhost:4000 and use model "smart" or "local".

**Stretch:** Add a dashboard of cost per feature and latency percentiles.

## Done when

- **D1.** You can see last week's spend per project _(needs a real run)_  
  _Evidence:_ results/cost/DATE-spend-by-project.csv exported from Langfuse or the proxy's spend API
- **D2.** Revoking the hosted key doesn't break your apps _(needs a real run)_  
  _Evidence:_ results/runs/DATE-failover.log
- **D3.** You can open the exact trace behind any bad answer _(needs a real run)_  
  _Evidence:_ README section showing how to go from an app log line to its trace, with an example trace id

## Pitfalls and misconceptions

- **Tracing personal data.** Symptom in code: Traces contain raw notes or emails and no masking is configured
- **Keys committed in config.** Symptom in code: api_key: sk-... in config.yaml instead of os.environ/NAME
- **Caching answers that shouldn't be shared.** Symptom in code: Cache key ignores user or temperature
- **Falling back to a model that can't do the job.** Symptom in code: Fallback list mixes tool-using and non-tool models

## Check your understanding

1. How does provider prompt caching differ from gateway response caching?
2. How would you attribute cost to a feature rather than a project?
3. When should a fallback not trigger?
4. What should never be stored in a trace?

## Reading

### Start here

- [LiteLLM proxy docs](https://docs.litellm.ai): Config, routing, fallbacks, budgets. _Covers: M1, M3, M4, proxy config, fallbacks, budgets_
- [Langfuse self-hosting](https://langfuse.com/self-hosting): Running Langfuse with Docker Compose. _Covers: M2, tracing_

### Go deeper

- [OpenTelemetry GenAI semantic conventions](https://github.com/open-telemetry/semantic-conventions-genai): The emerging standard for LLM spans. _Covers: M2, span conventions_
- [Prompt caching (Claude docs)](https://platform.claude.com/docs/en/build-with-claude/prompt-caching): Provider-side caching to cut cost and latency. _Covers: M4, provider caching_

### Tools and docs

- [Redis](https://redis.io/docs/latest/): Cache backend for the cost-control milestone. _Covers: M4, cache backend_
- [Arize Phoenix](https://github.com/Arize-ai/phoenix): Alternative tracing and eval UI built on OpenTelemetry. _Covers: M2, alternative tracing_

Learning path: AI engineer (previous: evals, next: agent).

Repo conventions: see conventions.md.
