// Project guides: AI & LLM apps
window.G = window.G || {};
Object.assign(window.G, {

rag: {
 why: "Retrieval-augmented generation is the most common pattern in production LLM work, and building it over your own notes means you can judge answer quality yourself instead of trusting a benchmark. Doing it locally forces you to understand every moving part.",
 goals: [
  "Ingest Markdown and PDF notes into a vector store with metadata (path, heading, date)",
  "Answer questions with inline citations that link back to the source chunk",
  "Compare at least two chunking strategies and two embedding models on 20+ hand-written questions",
  "Add hybrid search (BM25 + vectors) and show where it beats vectors alone"
 ],
 phases: [
  ["Ingest", "Walk a folder, extract text, split by heading, embed and store in LanceDB with metadata."],
  ["Retrieve and answer", "Top-k retrieval, a prompt that requires citations, a FastAPI endpoint and a tiny web or CLI front end."],
  ["Measure", "Write 20–30 questions with known source files. Score retrieval hit rate and answer faithfulness by hand."],
  ["Improve", "Try heading-aware chunking, contextual chunk headers, hybrid search and a reranker. Keep a results table."],
  ["Keep it fresh", "Incremental re-indexing on file change, deletes handled, a re-embed command when you switch models."]
 ],
 start: [
  ["Install Ollama, then pull a chat model and an embedding model. Model names here are examples; any current 7–9B instruct model from the Ollama library works.", `ollama pull llama3.1:8b
ollama pull nomic-embed-text`],
  ["Create the project with uv (or plain pip and a venv).", `uv init rag-notes && cd rag-notes
uv add lancedb ollama pyarrow fastapi uvicorn pypdf`],
  ["Embed and store a first batch of chunks.", `import lancedb, ollama, pathlib

db = lancedb.connect("./index")
rows = []
for p in pathlib.Path("~/notes").expanduser().rglob("*.md"):
    for i, chunk in enumerate(p.read_text().split("\\n## ")):
        vec = ollama.embed(model="nomic-embed-text", input=chunk)["embeddings"][0]
        rows.append({"vector": vec, "text": chunk, "path": str(p), "part": i})
tbl = db.create_table("notes", data=rows, mode="overwrite")`],
  ["Query it and ask the model to answer only from the retrieved chunks.", `q = "What did I decide about the home server?"
qv = ollama.embed(model="nomic-embed-text", input=q)["embeddings"][0]
hits = tbl.search(qv).limit(5).to_list()
ctx = "\\n\\n".join(f"[{i}] ({h['path']}) {h['text']}" for i, h in enumerate(hits))
msg = f"Answer using only the sources below and cite them like [0].\\n\\n{ctx}\\n\\nQuestion: {q}"
print(ollama.chat(model="llama3.1:8b", messages=[{"role": "user", "content": msg}])["message"]["content"])`],
  ["Before improving anything, write questions.csv with question, expected_file. Every later change is judged against it.", null]
 ],
 read: {
  start: [
   ["Retrieval-Augmented Generation (Lewis et al., 2020)", "https://arxiv.org/abs/2005.11401", "The original paper; read the intro and method."],
   ["Introducing Contextual Retrieval (Anthropic)", "https://www.anthropic.com/news/contextual-retrieval", "Chunk context, hybrid search and reranking with measured gains."],
   ["Chunking strategies for LLM applications (Pinecone)", "https://www.pinecone.io/learn/chunking-strategies/", "Practical overview of chunk sizes and methods."]
  ],
  deep: [
   ["Reciprocal Rank Fusion (Cormack et al., 2009)", "https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf", "The standard way to merge BM25 and vector results."],
   ["DeepEval RAG metrics", "https://github.com/confident-ai/deepeval", "Faithfulness and contextual recall for the Measure milestone."],
   ["MTEB embedding leaderboard", "https://huggingface.co/spaces/mteb/leaderboard", "Pick embedding models by task, size and language."],
   ["Sentence Transformers documentation", "https://sbert.net", "Embeddings, cross-encoders and fine-tuning."]
  ],
  docs: [
   ["FastAPI", "https://fastapi.tiangolo.com", "The API layer in milestone 2."],
   ["nomic-embed-text on Ollama", "https://ollama.com/library/nomic-embed-text", "Embedding model card and context length."],
   ["Ollama", "https://github.com/ollama/ollama", "Running models locally; API reference in docs/."],
   ["LanceDB", "https://github.com/lancedb/lancedb", "Embedded vector database with full-text search."],
   ["pgvector", "https://github.com/pgvector/pgvector", "Alternative: vectors inside Postgres."]
  ]
 },
 done: ["You can ask 20+ questions (30 recommended) and see a hit-rate number for each configuration", "Every answer cites a file you can open", "Re-indexing after editing a note takes seconds, not a full rebuild"]
},

evals: {
 why: "Teams shipping LLM features are bottlenecked on knowing whether a change made things better. Building an eval harness teaches you to turn fuzzy quality into numbers, and it's the skill most often missing in AI teams.",
 goals: [
  "A versioned golden dataset of 50+ cases for one real task (for example your RAG app or a classifier)",
  "Deterministic checks (contains, JSON schema, regex) plus model-graded rubrics",
  "A CI job that runs on every pull request and fails on regression",
  "A measured comparison of two models or prompts on quality, latency and cost"
 ],
 phases: [
  ["Pick a task and collect cases", "Start from real inputs. Label expected outputs or grading criteria by hand; 50 good cases beat 500 synthetic ones."],
  ["Cheap checks first", "Assertions that need no model: format, required fields, banned phrases, length."],
  ["Model-graded checks", "G-Eval rubrics and DeepEval's built-in metrics, graded by a judge model. Hand-grade 30 outputs and measure how often the judge agrees with you."],
  ["Automate", "Run deepeval test run in GitHub Actions; fail the pull request when any metric drops below its threshold. An 8B judge on a CPU runner is slow, so run a small subset (about 10 cases) in CI with a small or hosted judge, and the full suite locally."],
  ["Compare", "Run the suite across models and prompts; chart accuracy against cost per 1,000 calls."]
 ],
 start: [
  ["Create the project and install DeepEval with pytest.", `uv init my-evals && cd my-evals
uv add deepeval pytest ollama`],
  ["Pull a judge model. A local one through Ollama costs nothing; a stronger hosted judge usually agrees with your own grading more often. The test file passes the judge to each metric explicitly, so it also works in CI without extra setup.", `ollama pull llama3.1:8b`],
  ["Keep the cases in cases.csv under version control.", `ticket,expected
I was charged twice this month,billing
How do I export my data to CSV?,how-to
The app crashes when I upload a photo,bug`],
  ["Write test_classifier.py: a cheap deterministic check first, then a G-Eval rubric graded by the judge. For an exact label the plain assert is enough on its own; the rubric shows the pattern you'll need for free-text outputs such as RAG answers.", `import csv, ollama, pytest
from deepeval import assert_test
from deepeval.metrics import GEval
from deepeval.models import OllamaModel
from deepeval.test_case import LLMTestCase, SingleTurnParams

PROMPT = "Classify this support ticket as billing, bug or how-to. Reply with one word.\\n\\n{ticket}"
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
                            expected_output=case["expected"]), [correct_label])`],
  ["Run the suite. The same command goes in a GitHub Actions job, where any case below its threshold fails the pull request.", `uv run deepeval test run test_classifier.py`],
  ["To compare models, parametrize the model name as well and log the score, latency and cost of each run. For the RAG project, swap G-Eval for DeepEval's FaithfulnessMetric and AnswerRelevancyMetric. Hand-grade 30 outputs to measure how often the judge agrees with you.", null]
 ],
 read: {
  start: [
   ["Your AI product needs evals (Hamel Husain)", "https://hamel.dev/blog/posts/evals/", "The case for evals and a practical workflow."],
   ["Patterns for building LLM-based systems (Eugene Yan)", "https://eugeneyan.com/writing/llm-patterns/", "Evals, RAG, guardrails and more in one long read."],
   ["Create strong empirical evaluations (Claude docs)", "https://platform.claude.com/docs/en/test-and-evaluate/develop-tests", "Designing test cases and graders."]
  ],
  deep: [
   ["Who Validates the Validators? (Shankar et al., 2024)", "https://arxiv.org/abs/2404.12272", "Aligning LLM judges with human grading."],
   ["Judging LLM-as-a-Judge (Zheng et al., 2023)", "https://arxiv.org/abs/2306.05685", "Judge biases: position, verbosity, self-preference."],
   ["G-Eval (Liu et al., 2023)", "https://arxiv.org/abs/2303.16634", "The rubric-plus-reasoning method behind DeepEval's GEval metric."]
  ],
  docs: [
   ["pytest parametrize", "https://docs.pytest.org/en/stable/how-to/parametrize.html", "One test per case from your CSV."],
   ["GitHub Actions", "https://docs.github.com/en/actions", "Running the suite on every pull request."],
   ["DeepEval docs", "https://deepeval.com/docs/getting-started", "Test cases, metrics, datasets and CI."],
   ["DeepEval on GitHub", "https://github.com/confident-ai/deepeval", "Source, examples and the metric list."]
  ]
 },
 done: ["A pull request that makes the prompt worse fails CI", "You know your judge's agreement rate with your own grading", "You can say which model is cheapest per correct answer for this task"]
},

mcp: {
 why: "The Model Context Protocol has become the standard way to give assistants tools and data. Writing a server teaches tool design from the model's side: what makes a tool easy for an agent to use correctly, and where to put permission boundaries.",
 goals: [
  "An MCP server exposing 3–5 tools and at least one resource over a personal data source",
  "Clear tool descriptions and input schemas that a model uses correctly without extra prompting",
  "Read-only and write tools separated, with confirmation on writes",
  "Tested with the MCP Inspector and used from a real assistant client"
 ],
 phases: [
  ["Choose the data", "A SQLite or Postgres database, your notes folder, a reading list or a Home Assistant instance."],
  ["Read-only tools", "search, get-by-id and list-recent. Return compact, structured results."],
  ["Test with the Inspector", "Call each tool by hand, then from an assistant; rewrite descriptions where the model misuses them."],
  ["Write tools", "Add create and update tools with validation and an explicit dry-run option."],
  ["Remote", "Optional: Streamable HTTP transport, OAuth and a deploy to a small VPS."]
 ],
 start: [
  ["Create a project with the official Python SDK (version 2; v1 code that imports FastMCP needs the migration guide).", `uv init notes-mcp && cd notes-mcp
uv add "mcp[cli]"`],
  ["Write server.py with MCPServer.", `from mcp.server.mcpserver import MCPServer
import pathlib

mcp = MCPServer("notes")
ROOT = pathlib.Path("~/notes").expanduser()

@mcp.tool()
def search_notes(query: str, limit: int = 10) -> list[dict]:
    """Search note files by keyword. Returns path and first matching line."""
    out = []
    for p in ROOT.rglob("*.md"):
        for line in p.read_text(errors="ignore").splitlines():
            if query.lower() in line.lower():
                out.append({"path": str(p.relative_to(ROOT)), "line": line.strip()})
                break
        if len(out) >= limit:
            break
    return out

if __name__ == "__main__":
    mcp.run()`],
  ["Try it in the MCP Inspector.", `npx @modelcontextprotocol/inspector uv run server.py`],
  ["Add it to an MCP client (Claude Desktop, Claude Code or another) using the client's MCP server settings, pointing at the same command.", null]
 ],
 read: {
  start: [
   ["Model Context Protocol introduction", "https://modelcontextprotocol.io", "Concepts: tools, resources, prompts, transports."],
   ["Writing effective tools for agents (Anthropic)", "https://www.anthropic.com/engineering/writing-tools-for-agents", "How to design and evaluate tools for models."]
  ],
  deep: [
   ["MCP specification", "https://modelcontextprotocol.io/specification", "Protocol details; the Authorization and Transports sections cover the remote milestone."]
  ],
  docs: [
   ["Python SDK v2 docs and migration guide", "https://py.sdk.modelcontextprotocol.io/v2/migration/", "What changed from FastMCP to MCPServer."],
   ["Python SDK", "https://github.com/modelcontextprotocol/python-sdk", "MCPServer, examples."],
   ["TypeScript SDK", "https://github.com/modelcontextprotocol/typescript-sdk", "If you prefer Node."],
   ["MCP Inspector", "https://github.com/modelcontextprotocol/inspector", "Interactive testing tool."]
  ]
 },
 done: ["An assistant answers questions about your data using your tools without being told which to call", "Write tools refuse invalid input with a helpful error", "Tool results stay small enough not to flood the context window"]
},

agent: {
 why: "Agents are where LLM work is heading, and most failures come from loop design, not the model: runaway costs, lost state and no way for a human to step in. Building one with explicit budgets and checkpoints teaches the engineering side.",
 goals: [
  "A plan → search → read → write loop that produces a cited briefing on a topic",
  "Hard limits on steps, tokens and dollars, with graceful stop",
  "Checkpointed state so a crash or a pause resumes where it left off",
  "A human approval step before anything is published or sent",
  "Traces of every run that you can replay"
 ],
 phases: [
  ["Plain loop first", "Write the tool-use loop yourself with the model API: one search tool, one fetch tool, a stop condition."],
  ["Budgets and errors", "Count tokens and cost per step, cap steps, retry tool errors, report why it stopped, and write a trace of every step (input, output, tokens) for each run."],
  ["Graph and state", "Port to LangGraph with a checkpointer so runs pause and resume."],
  ["Human in the loop", "Interrupt before the final write; approve, edit or reject."],
  ["Evaluate", "10 topics, grade briefings with your eval harness; compare against a single-prompt baseline."]
 ],
 start: [
  ["Read Building effective agents first; it will stop you over-engineering.", null],
  ["Set up the project and a search backend (SearXNG locally, or a search API key).", `uv init research-agent && cd research-agent
uv add anthropic langgraph langgraph-checkpoint-sqlite httpx trafilatura
docker run -d -p 8888:8080 searxng/searxng`],
  ["SearXNG only returns HTML by default. Enable JSON in its settings.yml (search → formats: [html, json]) and restart, so the agent can call /search?q=...&format=json.", null],
  ["Write the loop by hand first: send messages with tool definitions, run each tool_use block, append the tool_result, repeat until the model stops asking for tools or you hit max_steps. Pick a current model id from the models overview page.", `MAX_STEPS = 12
for step in range(MAX_STEPS):
    resp = client.messages.create(model=MODEL, max_tokens=2000,
                                  tools=TOOLS, messages=messages)
    messages.append({"role": "assistant", "content": resp.content})
    if resp.stop_reason != "tool_use":
        break
    results = [run_tool(b) for b in resp.content if b.type == "tool_use"]
    messages.append({"role": "user", "content": results})
else:
    print("Stopped: step budget reached")`],
  ["Log input and output tokens per step from resp.usage and convert them to dollars; print a cost line at the end of every run.", null]
 ],
 read: {
  start: [
   ["Building effective agents (Anthropic)", "https://www.anthropic.com/engineering/building-effective-agents", "Workflows vs agents, and when each fits."],
   ["LLM Powered Autonomous Agents (Lilian Weng)", "https://lilianweng.github.io/posts/2023-06-23-agent/", "Planning, memory and tool use, surveyed."]
  ],
  deep: [
   ["ReAct (Yao et al., 2022)", "https://arxiv.org/abs/2210.03629", "Interleaving reasoning and actions."]
  ],
  docs: [
   ["Pydantic", "https://docs.pydantic.dev", "Typed tool inputs and agent state."],
   ["Tavily", "https://docs.tavily.com", "Hosted search API alternative to SearXNG."],
   ["Trafilatura", "https://trafilatura.readthedocs.io", "Extracting readable text from fetched pages."],
   ["Tool use with Claude", "https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview", "Tool definitions and the tool-use loop."],
   ["Models overview", "https://platform.claude.com/docs/en/about-claude/models/overview", "Current model ids and prices."],
   ["LangGraph", "https://github.com/langchain-ai/langgraph", "Graphs, checkpointers, interrupts."],
   ["SearXNG", "https://docs.searxng.org", "Self-hosted metasearch for the search tool."]
  ]
 },
 done: ["No run can cost more than the budget you set", "Killing the process mid-run and restarting resumes from the last step", "The agent beats a single-prompt baseline on your graded topics, or you know why it doesn't"]
},

extract: {
 why: "Turning messy documents into reliable structured data is one of the most valuable everyday uses of LLMs. It teaches schema design, validation and the honest handling of uncertainty.",
 goals: [
  "Extract receipts or invoices into a Pydantic schema with line items, totals and dates",
  "Validate results (totals add up, dates parse) and route failures to a review queue",
  "Compare text-first (OCR or layout parsing, then an LLM) with a vision model reading the image directly",
  "Store results in DuckDB with a link back to the source file"
 ],
 phases: [
  ["Collect 30 documents", "Real ones of mixed quality: photos, scans, digital PDFs. Hand-label 15 as ground truth."],
  ["Text-first pipeline", "Docling to Markdown, then an LLM with structured output into your schema."],
  ["Vision pipeline", "Send page images to a vision model with the same schema; compare field accuracy."],
  ["Validate and review", "Business rules plus a simple review UI for low-confidence records."],
  ["Load", "Write to DuckDB; query spending by month and merchant."]
 ],
 start: [
  ["Install the tools and a vision-capable model.", `uv init extract && cd extract
uv add docling pydantic ollama duckdb
ollama pull qwen2.5vl:7b
ollama pull llama3.1:8b`],
  ["Convert a document to Markdown to see what the parser gives you.", `uv run docling ./samples/receipt-01.pdf --to md --output ./out`],
  ["Define the schema and ask for JSON that matches it.", `from pydantic import BaseModel
import ollama, pathlib

class Item(BaseModel):
    description: str
    amount: float

class Receipt(BaseModel):
    merchant: str
    date: str
    items: list[Item]
    total: float

md = pathlib.Path("out/receipt-01.md").read_text()
r = ollama.chat(model="llama3.1:8b",
                messages=[{"role": "user", "content": "Extract this receipt:\\n" + md}],
                format=Receipt.model_json_schema())
receipt = Receipt.model_validate_json(r["message"]["content"])
assert abs(sum(i.amount for i in receipt.items) - receipt.total) < 0.05, "total mismatch"`],
  ["Score field-level accuracy against your 15 labelled documents before trying anything fancier.", null]
 ],
 read: {
  start: [
   ["Structured outputs in Ollama", "https://ollama.com/blog/structured-outputs", "Constraining output to a JSON schema."],
   ["Instructor", "https://python.useinstructor.com", "Patterns for validated extraction with retries."]
  ],
  deep: [
   ["Docling technical report", "https://arxiv.org/abs/2408.09869", "How layout-aware document parsing works."]
  ],
  docs: [
   ["DuckDB", "https://duckdb.org/docs/", "Storing and querying the extracted records."],
   ["Qwen2.5-VL on Ollama", "https://ollama.com/library/qwen2.5vl", "The vision model used in the vision pipeline."],
   ["Docling", "https://github.com/docling-project/docling", "PDF, image and Office parsing."],
   ["Pydantic", "https://docs.pydantic.dev", "Schemas and validation."],
   ["Tesseract OCR", "https://github.com/tesseract-ocr/tesseract", "Classic OCR baseline for comparison."]
  ]
 },
 done: ["Field accuracy is measured, not guessed, for both pipelines", "Records that fail validation never reach the database silently", "You can answer 'how much did I spend on groceries in March?' from the data"]
},

llmops: {
 why: "Once you have several LLM projects, you need one place to see what they cost, how slow they are and why a particular answer was bad. A gateway with tracing is how teams run LLMs in production.",
 goals: [
  "All model calls from your projects go through one OpenAI-compatible proxy",
  "Every call traced with prompt, response, latency, tokens and cost, tagged by project",
  "Fallback from a hosted model to a local one on error or rate limit",
  "Response caching and a per-project budget"
 ],
 phases: [
  ["Proxy", "LiteLLM proxy with a local Ollama model and one hosted model behind aliases."],
  ["Tracing", "Self-host Langfuse and send traces from the proxy; add project and user tags."],
  ["Reliability", "Retries, timeouts and fallbacks; break the hosted key on purpose and watch it fail over."],
  ["Cost control", "Caching with Redis, virtual keys with budgets per project."],
  ["Dashboards", "Cost per feature, p50 and p95 latency, error rate."]
 ],
 start: [
  ["Start Langfuse locally (needs Docker; uses several containers).", `git clone https://github.com/langfuse/langfuse.git
cd langfuse
docker compose up -d`],
  ["Install the LiteLLM proxy.", `uv tool install "litellm[proxy]"`],
  ["Write config.yaml with model aliases, a fallback and the Langfuse callback.", `model_list:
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
  success_callback: ["langfuse"]`],
  ["Set LANGFUSE_PUBLIC_KEY, LANGFUSE_SECRET_KEY and LANGFUSE_HOST (http://localhost:3000) from a Langfuse project, then start the proxy. If no traces appear, check LiteLLM's Langfuse integration page: the callback name has changed between Langfuse SDK versions (the OpenTelemetry-based one is langfuse_otel).", `litellm --config config.yaml --port 4000`],
  ["Point any OpenAI-compatible client at http://localhost:4000 and use model \"smart\" or \"local\".", null]
 ],
 read: {
  start: [
   ["LiteLLM proxy docs", "https://docs.litellm.ai", "Config, routing, fallbacks, budgets."],
   ["Langfuse self-hosting", "https://langfuse.com/self-hosting", "Running Langfuse with Docker Compose."]
  ],
  deep: [
   ["OpenTelemetry GenAI semantic conventions", "https://github.com/open-telemetry/semantic-conventions-genai", "The emerging standard for LLM spans."],
   ["Prompt caching (Claude docs)", "https://platform.claude.com/docs/en/build-with-claude/prompt-caching", "Provider-side caching to cut cost and latency."]
  ],
  docs: [
   ["Redis", "https://redis.io/docs/latest/", "Cache backend for the cost-control milestone."],
   ["Arize Phoenix", "https://github.com/Arize-ai/phoenix", "Alternative tracing and eval UI built on OpenTelemetry."]
  ]
 },
 done: ["You can see last week's spend per project", "Revoking the hosted key doesn't break your apps", "You can open the exact trace behind any bad answer"]
}

});
