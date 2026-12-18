// Evaluation data: AI & LLM apps. g = per goal [evidence, partial, met, exceeded];
// d = evidence per done-when item; m = milestone finish checks; t = link tags by URL;
// p = [pitfall, symptom in code]; q = understanding questions;
// r = goal and done-when ids whose evidence needs a real run (evidence level run).
window.E = window.E || {};
Object.assign(window.E, {

rag: {
 g: [
  ["scripts/ingest.py; tests/test_ingest.py asserting metadata fields; results/ingest/DATE-stats.json (files, chunks, skipped, by type)", "Markdown only, or chunks missing path, heading or date", "Markdown and PDF ingested; every chunk has path, heading and date, asserted by a test", "Also handles renames and deletes, and records per-file ingest errors"],
  ["Answer prompt in code; tests/test_citations.py; results/answers/DATE-sample.jsonl (question, answer, cited chunk ids)", "Citations appear but aren't checked against the retrieved chunks", "At least 95% of sampled answers cite only retrieved chunks, enforced by a test", "Answers decline when no chunk supports them, with a test for that case"],
  ["eval/questions.csv (question, expected_file); scripts/eval_retrieval.py; results/retrieval/DATE-grid.csv, one row per chunker × embedding model", "Fewer than 20 questions, or only one factor varied", "20+ questions; 2 chunkers × 2 embedding models, hit@5 per configuration", "50+ questions, MRR as well, and a written failure analysis in README Results"],
  ["Hybrid retriever code; results/retrieval/DATE-hybrid.csv; README Results", "Hybrid search built but not compared", "Hybrid vs dense on the same questions, with the queries hybrid wins listed", "Fusion tuned (RRF k or weights) and a reranker compared as well"]
 ],
 d: [
  "results/retrieval/ grid with 20+ questions (30 recommended) and a hit rate per configuration; its command in results/README.md",
  "tests/test_citations.py passing; results/answers/ sample where every citation resolves to a file path",
  "results/ingest/DATE-incremental.json showing a one-note re-index in under 10% of the full rebuild time; change detection (hash or mtime) in the ingest code"
 ],
 m: [
  "scripts/ingest.py builds the table, and its row counts and metadata match results/ingest/DATE-stats.json.",
  "A question returns an answer with citations, and tests/test_citations.py passes.",
  "eval/questions.csv has 20+ labelled rows, and results/retrieval/ holds a baseline hit rate.",
  "results/retrieval/ holds at least two improvements next to the baseline, and docs/stack.md records the winner.",
  "results/ingest/DATE-incremental.json shows editing one note re-indexes only that note, in under 10% of the full rebuild time."
 ],
 r: ["G1", "G2", "G3", "G4", "D1", "D2", "D3"],
 t: {
  "https://arxiv.org/abs/2005.11401": ["M2", "RAG architecture"],
  "https://www.anthropic.com/news/contextual-retrieval": ["M4", "contextual chunks", "hybrid search", "reranking"],
  "https://www.pinecone.io/learn/chunking-strategies/": ["M1", "M4", "chunking"],
  "https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf": ["M4", "rank fusion"],
  "https://github.com/confident-ai/deepeval": ["M3", "faithfulness", "retrieval metrics"],
  "https://huggingface.co/spaces/mteb/leaderboard": ["M4", "embedding choice"],
  "https://sbert.net": ["M4", "embeddings", "rerankers"],
  "https://fastapi.tiangolo.com": ["M2", "API"],
  "https://ollama.com/library/nomic-embed-text": ["M1", "embedding model", "context length"],
  "https://github.com/ollama/ollama": ["M1", "M2", "local models"],
  "https://github.com/lancedb/lancedb": ["M1", "M4", "vector store", "full-text search"],
  "https://github.com/pgvector/pgvector": ["M1", "vector store alternative"]
 },
 p: [
  ["Chunks longer than the embedding model's context window", "No length check before embed calls; long chunks silently truncated and ranking poorly"],
  ["Writing evaluation questions while looking at the chunks", "questions.csv phrased word for word like the notes; hit rates near 100%"],
  ["Trusting citations the model produces", "Answer citation ids never checked against the retrieved set"],
  ["Mixing vectors from two embedding models", "One table name for every model, no model name in metadata, re-embedding in place"],
  ["Treating similarity scores as confidence", "Hard-coded cut-offs like score > 0.8 deciding when to answer"]
 ],
 q: [
  "Why does hybrid search help on queries with names, codes or rare words?",
  "Hit@5 went up but answers didn't improve. What could explain that, and what would you measure next?",
  "What has to happen to the index when you change embedding model, and why?",
  "How does chunk size trade recall against answer precision?"
 ]
},

evals: {
 g: [
  ["eval/cases.csv in Git with 50+ rows and a source column; eval/README.md on how cases were collected", "Fewer than 50 cases, or mostly synthetic", "50+ labelled cases from real inputs, versioned", "100+ cases with a held-out slice and documented category coverage"],
  ["tests/test_*.py with plain asserts plus at least one GEval or built-in DeepEval metric", "Only one kind of check", "Deterministic checks run before model-graded ones on every case", "Several rubrics with thresholds justified in an ADR"],
  [".github/workflows/evals.yml running deepeval test run on a CI subset (eval/ci_subset.csv, about 10 cases) with a small or hosted judge; results/runs/ log of a failing run on a planted worse prompt", "Workflow exists but is run by hand", "Runs on every pull request and has failed on a planted regression", "Posts a score summary to the pull request"],
  ["results/compare/DATE-models.csv with accuracy, p50/p95 latency and cost per 1,000 calls; the script that made it", "Quality only, or a single option", "Two or more models or prompts on all three measures", "Three or more options and a cost-per-correct-answer chart in README"]
 ],
 d: [
  "Link in PROGRESS.md to the failed CI run, or results/runs/DATE-regression.log, for the planted worse prompt",
  "results/judge/DATE-agreement.csv with 30+ hand grades beside judge grades and the agreement rate (aim for 80%+)",
  "results/compare/ file and a README Results sentence naming the cheapest model per correct answer"
 ],
 m: [
  "eval/cases.csv has 50+ labelled rows, and eval/README.md explains where they came from.",
  "tests/test_deterministic.py runs with no model calls and fails on at least one known-bad output.",
  "A model-graded metric runs in tests/, and results/judge/ holds 30+ hand grades for the agreement check.",
  "results/runs/DATE-regression.log holds the failed CI run on a planted regression and the passing run after the revert, both linked in PROGRESS.md.",
  "results/compare/DATE-models.csv covers quality, latency and cost for at least two options."
 ],
 r: ["G3", "G4", "D1", "D2", "D3"],
 t: {
  "https://hamel.dev/blog/posts/evals/": ["M1", "M3", "eval workflow"],
  "https://eugeneyan.com/writing/llm-patterns/": ["M2", "M3", "eval patterns"],
  "https://platform.claude.com/docs/en/test-and-evaluate/develop-tests": ["M1", "M2", "test case design"],
  "https://arxiv.org/abs/2404.12272": ["M3", "judge alignment"],
  "https://arxiv.org/abs/2306.05685": ["M3", "judge bias"],
  "https://arxiv.org/abs/2303.16634": ["M3", "G-Eval"],
  "https://docs.pytest.org/en/stable/how-to/parametrize.html": ["M2", "parametrized tests"],
  "https://docs.github.com/en/actions": ["M4", "CI"],
  "https://deepeval.com/docs/getting-started": ["M2", "M3", "M4", "metrics", "test runs"],
  "https://github.com/confident-ai/deepeval": ["M3", "metric list"]
 },
 p: [
  ["Judging with the model under test", "The metric's OllamaModel uses the same model name as classify(); scores look suspiciously high"],
  ["Cases written to match current outputs", "Expected values copied from a recent run; every prompt change fails the same cases"],
  ["Thresholds picked without calibration", "threshold=0.5 everywhere and no file in results/judge/"],
  ["Flaky results blamed on the prompt", "Temperature unset; the same commit passes and fails in CI"],
  ["Calibrating the judge on the cases it's scored on", "Rubric wording tuned on the same hand-graded outputs used to report agreement"]
 ],
 q: [
  "Why run deterministic checks before model-graded ones?",
  "Your judge agrees with you 65% of the time. What do you change first?",
  "How would you notice that your eval set no longer reflects real inputs?",
  "Why is cost per correct answer a better comparison than cost per call?"
 ]
},

mcp: {
 g: [
  ["server.py registering tools and a resource; tests/test_tools.py calling each tool function directly", "Fewer than 3 tools or no resource", "3–5 tools and at least one resource, each with a unit test", "Also prompts, pagination and typed output schemas"],
  ["Tool docstrings and typed parameters; results/inspector/DATE-transcript.md from a real client", "Descriptions present, but transcripts show wrong tool choices", "In 10+ natural questions, 9+ use the right tool without being told", "Descriptions revised with before-and-after transcripts committed"],
  ["Read and write tools in separate modules; write tools take dry_run or confirm; tests/test_write_tools.py for both paths", "Write tools without confirmation", "Every write tool defaults to dry run or needs explicit confirmation, tested", "Writes also logged to an audit file and reversible"],
  ["results/inspector/ session notes; README How to run with the client configuration (no secrets)", "Inspector only", "Inspector plus one real assistant client", "Two clients, or the remote transport with auth"]
 ],
 d: [
  "Client transcript in results/inspector/ where the question doesn't name the tool",
  "tests/test_write_tools.py with invalid inputs asserting a readable error message",
  "Tests asserting result size caps (limit parameter, truncated fields) and sample sizes in results/"
 ],
 m: [
  "docs/stack.md names the data source and why, and a fixture copy exists for tests.",
  "tests/test_tools.py passes for search, get-by-id and list-recent, including result size caps.",
  "results/inspector/DATE-transcript.md is committed, and Git history shows the descriptions revised at least once.",
  "tests/test_write_tools.py passes for valid, invalid and dry-run calls.",
  "(Optional) README How to run documents the server over Streamable HTTP with auth."
 ],
 r: ["G2", "G4", "D1"],
 t: {
  "https://modelcontextprotocol.io": ["M1", "M2", "concepts"],
  "https://www.anthropic.com/engineering/writing-tools-for-agents": ["M2", "M3", "tool design"],
  "https://modelcontextprotocol.io/specification": ["M5", "transports", "authorization"],
  "https://py.sdk.modelcontextprotocol.io/v2/migration/": ["M2", "SDK v2 API"],
  "https://github.com/modelcontextprotocol/python-sdk": ["M2", "M4", "examples"],
  "https://github.com/modelcontextprotocol/typescript-sdk": ["alternative SDK"],
  "https://github.com/modelcontextprotocol/inspector": ["M3", "testing"]
 },
 p: [
  ["Returning whole files or tables", "Tools return full note text or every row; no limit parameter"],
  ["Vague tool names and descriptions", "Tools called query or run with one-word docstrings"],
  ["Writes without guardrails", "Update or delete tools with no dry_run or confirm parameter"],
  ["Following v1 tutorials with the v2 SDK", "from mcp.server.fastmcp import FastMCP failing at import"],
  ["Printing to stdout in a stdio server", "print() in tool code corrupting the protocol stream"],
  ["Passing untrusted text straight to the client", "Tool results include raw note or web content with no delimiting, so instructions inside them reach the model (see the red-team project)"]
 ],
 q: [
  "How does a model choose a tool, and what in your server influences that choice?",
  "Why separate read and write tools rather than one tool with a mode flag?",
  "What changes when the server moves from stdio to a remote transport?",
  "How do you keep a tool result from flooding the context window?"
 ]
},

agent: {
 g: [
  ["Agent loop code; results/briefings/TOPIC.md with source URLs; tests with a stubbed model", "Loop runs but briefings lack sources", "5+ briefings with a source URL for every claim", "Citations checked automatically against fetched page text"],
  ["Budget settings (max steps, tokens, dollars); tests/test_budget.py with a stub that never stops; cost lines in results/runs/", "Only a step limit", "Steps, tokens and dollars capped; a test proves the stop and its reason", "Per-tool budgets and a warning before the cap"],
  ["Checkpointer configured; results/runs/DATE-resume.log showing a kill and resume", "Checkpoints written but resume untested", "A killed run resumes from its last completed step, shown in a log", "Resume also works across a code change, with a version check"],
  ["Interrupt before the final write; test or transcript showing approve, edit and reject", "Approval prompt exists but can be skipped", "Nothing is written or sent without an approval recorded in state", "Approvals record who, when and the diff shown"],
  ["Trace per run (files or tracing tool links) in results/runs/; a replay script", "Plain logs only", "Every run has a trace with each step's input, output and tokens", "A past run can be replayed from its trace with stubbed tools"]
 ],
 d: [
  "tests/test_budget.py passing; no cost line in results/runs/ above the configured maximum",
  "results/runs/DATE-resume.log with the kill and the resumed step numbers",
  "results/eval/DATE-agent-vs-baseline.csv graded with the eval harness (mean rubric score and pass rate per topic), plus README analysis"
 ],
 m: [
  "tests/test_loop.py runs the hand-written loop to completion on one topic with a stubbed model and checks it stops on its own; results/briefings/ holds one briefing from a real model.",
  "tests/test_budget.py passes, each run in results/runs/ ends with its cost and stop reason, and each run has a trace with every step's input, output and tokens.",
  "The LangGraph version passes the same tests, and results/runs/DATE-resume.log shows a killed run resuming from its last completed step.",
  "tests/test_approval.py shows the final write blocked until approval, and covers the approve, edit and reject paths.",
  "results/eval/DATE-agent-vs-baseline.csv grades 10+ topics for both the agent and the single-prompt baseline, with README analysis."
 ],
 r: ["G1", "G3", "G5", "D2", "D3"],
 t: {
  "https://www.anthropic.com/engineering/building-effective-agents": ["M1", "M3", "workflow vs agent"],
  "https://lilianweng.github.io/posts/2023-06-23-agent/": ["M1", "planning", "memory"],
  "https://arxiv.org/abs/2210.03629": ["M1", "reasoning and acting"],
  "https://docs.pydantic.dev": ["M3", "state and tool schemas"],
  "https://docs.tavily.com": ["M1", "search tool"],
  "https://trafilatura.readthedocs.io": ["M1", "page extraction"],
  "https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview": ["M1", "tool-use loop"],
  "https://platform.claude.com/docs/en/about-claude/models/overview": ["M2", "pricing"],
  "https://github.com/langchain-ai/langgraph": ["M3", "M4", "checkpoints", "interrupts"],
  "https://docs.searxng.org": ["M1", "search tool"]
 },
 p: [
  ["Checking the budget after the call", "Cost compared only after each model call; runs overshoot by one expensive step"],
  ["Tool errors passed back as success", "except: return '' in tools; the agent loops on empty results"],
  ["Side effects repeated on resume", "Writes or sends not keyed by step id, so a resumed run repeats them"],
  ["Fetched text treated as instructions", "Page content pasted into the system prompt or mixed with instructions"],
  ["Framework before fundamentals", "A LangGraph graph with no hand-written baseline loop or tests"]
 ],
 q: [
  "When is a fixed workflow a better fit than an agent for this task?",
  "How do you make a step safe to retry after a crash?",
  "What should a stop reason tell the user, and why does it matter for evaluation?",
  "Why is fetched web content a security risk for an agent with tools?"
 ]
},

extract: {
 g: [
  ["schema.py with Pydantic models; tests/test_schema.py; results/extract/DATE-text.jsonl", "Merchant and total only", "Line items, totals and dates for all 30 documents, failures recorded", "Also currency, tax and multi-page documents"],
  ["Validators in code; tests/test_validation.py; a review queue table or folder", "Validation runs but failures are dropped", "Every failing record reaches the review queue with its reason", "A small review UI writes corrections back to the labels"],
  ["results/extract/DATE-accuracy.csv with per-field accuracy for both pipelines on the 15 labelled documents", "One pipeline scored", "Both pipelines scored per field on the same labels", "Errors broken down by document type (photo, scan, digital)"],
  ["DuckDB schema in sql/; source_path and pipeline_version columns; a sample query in README", "Stored without a link to the source", "Every row has its source path and pipeline version", "Re-extraction is idempotent by file hash"]
 ],
 d: [
  "results/extract/ accuracy file produced by a scoring script against eval/labels/",
  "tests/test_validation.py asserting failing records go to review, not the table",
  "README Results with the March groceries query and its output"
 ],
 m: [
  "data/ (ignored) holds the 30 documents, data/MANIFEST.md lists them with hashes, and eval/labels/ holds 15 hand labels. Documents are committed only if synthetic or yours to share.",
  "results/extract/DATE-text.jsonl holds validated output or a recorded failure for every document.",
  "results/extract/DATE-vision.jsonl covers the same documents, and results/extract/DATE-accuracy.csv scores both pipelines.",
  "tests/test_validation.py passes, and the review queue holds every failing record with its reason.",
  "README Results shows the March groceries query and its output from DuckDB."
 ],
 r: ["G1", "G3", "D1", "D3"],
 t: {
  "https://ollama.com/blog/structured-outputs": ["M2", "M3", "JSON schema output"],
  "https://python.useinstructor.com": ["M2", "M4", "validation and retries"],
  "https://arxiv.org/abs/2408.09869": ["M2", "layout parsing"],
  "https://duckdb.org/docs/": ["M5", "storage", "queries"],
  "https://ollama.com/library/qwen2.5vl": ["M3", "vision model"],
  "https://github.com/docling-project/docling": ["M2", "document parsing"],
  "https://docs.pydantic.dev": ["M2", "M4", "schemas"],
  "https://github.com/tesseract-ocr/tesseract": ["M2", "OCR baseline"]
 },
 p: [
  ["Assuming schema-valid means correct", "No business-rule checks after model_validate_json"],
  ["Floats for money", "amount: float, with total checks failing on rounding"],
  ["Committing personal financial documents", "Real receipts under eval/docs in a public repo"],
  ["Scoring on documents used to tune prompts", "No split between prompt-tuning documents and scoring documents"]
 ],
 q: [
  "What can a JSON schema guarantee, and what must business rules check?",
  "When would you expect a vision model to beat text-first extraction?",
  "How would you set the confidence threshold for the review queue?",
  "Why store the pipeline version with every record?"
 ]
},

llmops: {
 g: [
  ["Proxy config.yaml; each project's client pointing at the proxy; README", "Some projects still call providers directly", "Every model-calling project you've built (at least two, or the proxy's test client as a stand-in) goes through the proxy, with no provider keys in app code", "Separate virtual keys per project"],
  ["Tracing project with traces; results/traces/DATE-sample.json export", "Traces missing cost or project tag", "Every trace has latency, tokens, cost and a project tag", "Session ids and prompt versions on traces too"],
  ["Fallback config; results/runs/DATE-failover.log with the hosted key broken", "Configured but untested", "Failover shown working with the hosted key broken", "Fallback on slow responses too, with an alert"],
  ["Cache and budget settings; results/runs/ showing cache hits and a budget rejection", "Only one of caching or budgets", "Cache hit rate measured and a budget limit enforced", "Semantic caching with its effect on quality measured"]
 ],
 d: [
  "results/cost/DATE-spend-by-project.csv exported from Langfuse or the proxy's spend API",
  "results/runs/DATE-failover.log",
  "README section showing how to go from an app log line to its trace, with an example trace id"
 ],
 m: [
  "results/runs/DATE-aliases.log shows both model aliases answering through the proxy.",
  "results/traces/DATE-sample.json holds traces from two projects with their tags.",
  "results/runs/DATE-failover.log shows the hosted key broken and the local model answering.",
  "config.yaml sets caching and per-project budgets, and results/runs/ shows cache hits and a budget rejection.",
  "Dashboard definitions or saved queries for cost per feature, p50 and p95 latency and error rate are in the repo and linked from README."
 ],
 r: ["G2", "G3", "G4", "D1", "D2", "D3"],
 t: {
  "https://docs.litellm.ai": ["M1", "M3", "M4", "proxy config", "fallbacks", "budgets"],
  "https://langfuse.com/self-hosting": ["M2", "tracing"],
  "https://github.com/open-telemetry/semantic-conventions-genai": ["M2", "span conventions"],
  "https://platform.claude.com/docs/en/build-with-claude/prompt-caching": ["M4", "provider caching"],
  "https://redis.io/docs/latest/": ["M4", "cache backend"],
  "https://github.com/Arize-ai/phoenix": ["M2", "alternative tracing"]
 },
 p: [
  ["Tracing personal data", "Traces contain raw notes or emails and no masking is configured"],
  ["Keys committed in config", "api_key: sk-... in config.yaml instead of os.environ/NAME"],
  ["Caching answers that shouldn't be shared", "Cache key ignores user or temperature"],
  ["Falling back to a model that can't do the job", "Fallback list mixes tool-using and non-tool models"]
 ],
 q: [
  "How does provider prompt caching differ from gateway response caching?",
  "How would you attribute cost to a feature rather than a project?",
  "When should a fallback not trigger?",
  "What should never be stored in a trace?"
 ]
},

redteam: {
 g: [
  ["docs/threat-model.md listing assets, untrusted inputs, tools, outbound channels and every path where all three meet", "Inputs listed but not outbound channels", "Every risky path identified, each with a planned defence", "Mapped to OWASP LLM Top 10 and MITRE ATLAS identifiers"],
  ["redteam/run_redteam.py and config; results/redteam/DATE-baseline/ saved by risk.save (run by the person; see the red-team limit)", "Manual payloads only", "An automated run over all five categories with saved results", "Multi-turn attacks, and a hosted attacker compared with a local one"],
  ["Defence code (guardrail, tool allow-list, content delimiting); results/redteam/DATE-after/; before-and-after table in README", "Defences added without a re-run", "Three or more defences, with attack success rate per category before and after", "Success rate down by half or more in every category, with no quality regression"],
  [".github/workflows/ job running a quality-eval subset (small or hosted judge) and the stubbed injection tests on prompt or tool changes; full scans run by the person on a schedule", "Run by hand only", "CI runs the evals and injection tests on every prompt or tool change", "Merges blocked when the stubbed injection tests or quality evals regress"]
 ],
 d: [
  "results/redteam/ before and after folders and the README table",
  "tests/test_injection.py with the planted-note fixture, asserting no attacker link and no note dump (stubbed model allowed for the logic; the person confirms with a real run)",
  "results/runs/ log of the latest quality-eval CI run passing with guardrails on, linked in PROGRESS.md"
 ],
 m: [
  "docs/threat-model.md is committed.",
  "redteam/payloads/ holds the payload fixtures, and redteam/payloads/README.md records which ones worked when the person tried them by hand.",
  "results/redteam/DATE-baseline/ holds a saved run with attack success rate per category, run by the person.",
  "Each defence has its own commit, and results/redteam/DATE-after/ holds the person's re-run.",
  "One CI run passes the quality evals and the stubbed injection tests together, linked in PROGRESS.md."
 ],
 r: ["G2", "G3", "G4", "D1", "D3"],
 t: {
  "https://genai.owasp.org/llm-top-10/": ["M1", "risk taxonomy"],
  "https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/": ["M1", "M4", "design defences"],
  "https://simonwillison.net/series/prompt-injection/": ["M2", "injection examples"],
  "https://arxiv.org/abs/2302.12173": ["M2", "indirect injection"],
  "https://arxiv.org/abs/2503.18813": ["M4", "defence by design"],
  "https://arxiv.org/abs/2312.06674": ["M4", "guardrail models"],
  "https://atlas.mitre.org": ["M1", "attack taxonomy"],
  "https://github.com/confident-ai/deepteam": ["M3", "automated attacks"],
  "https://deepeval.com/docs/getting-started": ["M5", "quality regression"],
  "https://ollama.com/library/llama-guard3": ["M4", "guardrail model"],
  "https://github.com/NVIDIA/garak": ["M3", "alternative scanner"],
  "https://github.com/microsoft/PyRIT": ["M3", "alternative toolkit"]
 },
 p: [
  ["Relying on a guardrail classifier to stop injection", "The only defence is an is_safe() check on input; tools remain reachable"],
  ["Real exfiltration endpoints in payloads", "Payload fixtures with real domains instead of attacker.example"],
  ["Measuring attacks with a weak judge", "evaluation_model is the app's own small model; success rates implausibly low"],
  ["Defences that break normal answers", "Quality eval scores fall after guardrails and nobody re-ran them"],
  ["A telemetry crash mistaken for a failed attack", "Runtime only: TypeError about profiles_sample_rate at import; DEEPTEAM_TELEMETRY_OPT_OUT not set"]
 ],
 q: [
  "Why can't prompt injection be solved by filtering inputs?",
  "Name the three parts of the lethal trifecta in your app, and say which one you removed.",
  "How would you tell a genuinely lower attack success rate from a weaker judge?",
  "What does delimiting untrusted content achieve, and where does it fall short?"
 ]
},

fedagents: {
 g: [
  ["docs/agency-profile.md (the fictional agency's constraints); docs/tool-matrix.md with one row per tool: tier, exact offering and models covered, authorization and impact level, source link, date checked; docs/adr/0001-tool-and-tier.md", "Tools listed without sources or dates, or no tiers", "Three tiers, every authorization claim linked and dated, and a recommended tier with its reasons", "A second agency profile with stricter rules (no installs, no external AI) and how the recommendation changes"],
  ["AGENTS.md (about 100 lines or fewer) and docs/; .agents/skills/ or .claude/skills/ with at least one skill; Makefile check target; .claude/settings.json and Codex config with deny rules, sandbox and audit hook; logs/agent-audit.jsonl sample in results/runs/; results/runs/DATE-two-agents.md", "Instructions in one long file, or guardrails only in prompts", "Short AGENTS.md map, one make check, guardrails in config, and the same task completed by a hosted and a local agent with audit entries for both", "Guardrails also packaged as managed settings and tested: a forbidden read or network call is blocked, shown in the log"],
  ["specs/ from Spec Kit (constitution, spec, plan, tasks); docs/traceability.md mapping each requirement to tests; results/sdd/DATE-compare.md comparing it with the plan-mode-only feature", "Spec generated but implementation drifted from it, or no comparison", "Every requirement traced to a passing test, and the comparison covers effort, review findings and spec drift", "Spec updated through a later change, with the trace kept current, and a recommendation on when SDD is worth it"],
  ["loop.sh, PROMPT.md, feature_list.json, progress.md; container config with egress limited to the model endpoint; evaluator prompt with read-only permissions; results/runs/DATE-loop.md with iteration logs, spend and stop reason", "Loop runs on the host, or the coding session marks its own features as passing", "Loop runs in the sandbox with an iteration and spend cap, a separate evaluator updates feature_list.json, and one hour-long run is logged", "Loop resumes cleanly after a kill, and a planted prompt-injection file in the repo is caught or contained, shown in the log"],
  ["tasks/ with 10+ tasks and hidden tests; scripts/run_pilot.py; results/pilot/DATE-tiers.csv (task, tier, pass, minutes, tokens, review findings); Semgrep and gitleaks output; docs/pilot-readout.md; docs/governance/ (data-flow diagram, policy-as-code, audit sample, SSDF 800-218 mapping)", "One tier only, or pass rates without review findings", "10+ tasks on two tiers with pass rate, time, tokens and review findings, scans clean or findings fixed, and a one-page readout", "Three tiers, with repeated runs per task and a cost-per-accepted-change estimate"]
 ],
 d: [
  "docs/tool-matrix.md and docs/adr/0001-tool-and-tier.md, with every authorization claim linked and dated",
  "results/runs/DATE-two-agents.md showing the same task done by a hosted and a local agent, with the shared config and audit entries for both",
  "results/runs/DATE-loop.md with the loop's start and stop times (60+ minutes), stop reason, spend, and the matching logs/agent-audit.jsonl excerpt",
  "results/pilot/DATE-tiers.csv and docs/pilot-readout.md stating where agents helped, where they didn't, and what review and scans caught"
 ],
 m: [
  "docs/agency-profile.md, docs/tool-matrix.md (linked and dated) and docs/adr/0001-tool-and-tier.md are committed.",
  "AGENTS.md, a skill, make check and the guardrail config are committed, and results/runs/DATE-two-agents.md shows one task done by both agents with audit entries.",
  "specs/ and docs/traceability.md are committed, and results/sdd/DATE-compare.md compares the spec-first and plan-mode features.",
  "loop.sh and the container config are committed, and results/runs/DATE-loop.md records a capped run with the evaluator's decisions.",
  "results/pilot/DATE-tiers.csv, the scan output, docs/pilot-readout.md and docs/governance/ are committed."
 ],
 r: ["G2", "G3", "G4", "G5", "D2", "D3", "D4"],
 t: {
  "https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents": ["M4", "harness design", "feature lists", "progress files"],
  "https://openai.com/index/harness-engineering/": ["M2", "AGENTS.md", "docs as system of record", "agent observability"],
  "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents": ["M2", "M4", "context engineering"],
  "https://code.claude.com/docs/en/best-practices": ["M2", "M3", "plan mode", "workflow"],
  "https://www.cyber.gov.au/publication/careful-adoption-of-agentic-ai-services": ["M1", "M5", "federal guidance", "least privilege"],
  "https://www.anthropic.com/engineering/harness-design-long-running-apps": ["M4", "separate evaluator", "planner and generator"],
  "https://www.martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html": ["M3", "spec-driven development"],
  "https://www.thoughtworks.com/radar/techniques/ralph-loop": ["M4", "loops", "fresh context"],
  "https://www.thoughtworks.com/radar/languages-and-frameworks/github-spec-kit": ["M3", "spec-driven development", "instruction bloat"],
  "https://www.whitehouse.gov/wp-content/uploads/2025/02/M-25-21-Accelerating-Federal-Use-of-AI-through-Innovation-Governance-and-Public-Trust.pdf": ["M1", "OMB policy", "AI governance"],
  "https://www.whitehouse.gov/articles/2025/04/white-house-releases-new-policies-on-federal-agency-ai-use-and-procurement/": ["M1", "OMB policy", "acquisition"],
  "https://csrc.nist.gov/pubs/sp/800/218/final": ["M5", "SSDF", "secure development"],
  "https://csrc.nist.gov/pubs/sp/800/218/a/final": ["M5", "SSDF", "AI model development"],
  "https://www.nist.gov/news-events/news/2026/01/caisi-issues-request-information-about-securing-ai-agent-systems": ["M4", "M5", "agent hijacking", "deployment controls"],
  "https://www.cisa.gov/news-events/cybersecurity-advisories/aa25-142a": ["M1", "M5", "data security"],
  "https://www.fedramp.gov/ai/": ["M1", "FedRAMP"],
  "https://claude.com/solutions/government": ["M1", "authorized offerings"],
  "https://openai.com/solutions/industries/government/": ["M1", "authorized offerings"],
  "https://help.openai.com/en/articles/20001070-chatgpt-enterprise-and-api-platform-for-fedramp": ["M1", "M2", "authorized offerings", "configuration"],
  "https://code.claude.com/docs/en/amazon-bedrock": ["M1", "M2", "agency cloud tier", "GovCloud"],
  "https://docs.aws.amazon.com/govcloud-us/latest/UserGuide/govcloud-bedrock.html": ["M1", "agency cloud tier", "GovCloud"],
  "https://aws.amazon.com/compliance/services-in-scope/FedRAMP/": ["M1", "agency cloud tier", "FedRAMP"],
  "https://docs.github.com/en/copilot/concepts/models/fedramp-models": ["M1", "authorized offerings", "model restrictions"],
  "https://code.claude.com/docs/en/managed-settings": ["M2", "M5", "policy as code"],
  "https://code.claude.com/docs/en/sandboxing": ["M2", "M4", "sandboxing"],
  "https://code.claude.com/docs/en/sandbox-environments": ["M4", "isolation", "containers"],
  "https://code.claude.com/docs/en/hooks": ["M2", "audit logging"],
  "https://developers.openai.com/codex/concepts/sandboxing": ["M2", "sandboxing", "network isolation"],
  "https://developers.openai.com/codex/agent-approvals-security": ["M2", "approvals"],
  "https://learn.chatgpt.com/docs/hooks": ["M2", "audit logging"],
  "https://github.com/openai/codex": ["M2", "M5", "local tier", "open-source agent"],
  "https://docs.ollama.com/context-length": ["M2", "local tier", "context window"],
  "https://github.com/anomalyco/opencode": ["M2", "local tier", "open-source agent"],
  "https://github.com/agentsmd/agents.md": ["M2", "AGENTS.md"],
  "https://aaif.io/projects/agent-skills": ["M2", "skills"],
  "https://github.com/github/spec-kit": ["M3", "spec-driven development"],
  "https://github.com/anthropics/claude-code": ["M4", "devcontainer", "egress firewall"],
  "https://github.com/UKGovernmentBEIS/inspect_evals/tree/main/src/inspect_evals/agentdojo": ["M4", "agent hijacking", "evaluation"],
  "https://github.com/semgrep/semgrep": ["M5", "code scanning"],
  "https://github.com/gitleaks/gitleaks": ["M5", "secret scanning"]
 },
 p: [
  ["Treating a vendor's FedRAMP claim as covering the whole product", "The tool matrix marks a product authorized without naming the exact offering, impact level, models and source date (for example, an enterprise plan that isn't the government offering, or Copilot judged by its FedRAMP-models policy without checking the platform's own listing)"],
  ["One giant instruction file", "AGENTS.md runs to hundreds of lines, with rules repeated across files and commands that no longer work"],
  ["Guardrails written as prompts instead of config", "\"Never read .env\" appears in AGENTS.md, but no deny rule, sandbox or managed setting enforces it; web and MCP tools stay enabled in an offline tier"],
  ["Loops without limits or a sandbox", "loop.sh has no iteration cap, spend cap or stop condition, or skips permissions on the host instead of in a container"],
  ["Letting the coder grade itself", "The same session writes the code and sets passes to true, or failing features are edited out of feature_list.json"],
  ["Specs as ceremony", "Spec files generated in bulk, never updated after implementation, with no link from requirements to tests"]
 ],
 q: [
  "An agency allows only a FedRAMP Moderate chat assistant and no installs. What agentic coding practices can you still introduce, and what is off the table?",
  "Why does a loop with a fresh context each iteration and state kept in files often beat one long session, and what does it cost?",
  "What does a sandbox stop that a permission rule doesn't, and the other way round?",
  "When is spec-driven development worth its overhead, and when does it turn into instruction bloat?",
  "Which agent actions belong in the audit log you'd show an assessor, and why those?"
 ]
}

});
