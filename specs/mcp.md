# MCP server for a personal data source

- **id:** `mcp` · **spec:** 1.2
- **Area:** AI & LLM apps · **Level:** Starter · **Time:** 1 weekend · **Cost:** $0
- **Technologies:** Model Context Protocol, Python SDK, TypeScript SDK, SQLite / Postgres

Expose your Postgres, Home Assistant or reading list as Model Context Protocol tools that any MCP-capable assistant can call.

## Why

The Model Context Protocol has become the standard way to give assistants tools and data. Writing a server teaches tool design from the model's side: what makes a tool easy for an agent to use correctly, and where to put permission boundaries.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. An MCP server exposing 3–5 tools and at least one resource over a personal data source

- **Evidence:** server.py registering tools and a resource; tests/test_tools.py calling each tool function directly
- **Partial:** Fewer than 3 tools or no resource
- **Met:** 3–5 tools and at least one resource, each with a unit test
- **Exceeded:** Also prompts, pagination and typed output schemas

### G2. Clear tool descriptions and input schemas that a model uses correctly without extra prompting (needs a real run)

- **Evidence:** Tool docstrings and typed parameters; results/inspector/DATE-transcript.md from a real client
- **Partial:** Descriptions present, but transcripts show wrong tool choices
- **Met:** In 10+ natural questions, 9+ use the right tool without being told
- **Exceeded:** Descriptions revised with before-and-after transcripts committed

### G3. Read-only and write tools separated, with confirmation on writes

- **Evidence:** Read and write tools in separate modules; write tools take dry_run or confirm; tests/test_write_tools.py for both paths
- **Partial:** Write tools without confirmation
- **Met:** Every write tool defaults to dry run or needs explicit confirmation, tested
- **Exceeded:** Writes also logged to an audit file and reversible

### G4. Tested with the MCP Inspector and used from a real assistant client (needs a real run)

- **Evidence:** results/inspector/ session notes; README How to run with the client configuration (no secrets)
- **Partial:** Inspector only
- **Met:** Inspector plus one real assistant client
- **Exceeded:** Two clients, or the remote transport with auth

## Learning goals

- Tool and schema design for agents
- Read vs write permission boundaries
- How agents choose and chain tools

## Milestones

### M1. Choose the data

A SQLite or Postgres database, your notes folder, a reading list or a Home Assistant instance.

**Finished when:** docs/stack.md names the data source and why, and a fixture copy exists for tests.

### M2. Read-only tools

search, get-by-id and list-recent. Return compact, structured results.

**Finished when:** tests/test_tools.py passes for search, get-by-id and list-recent, including result size caps.

### M3. Test with the Inspector

Call each tool by hand, then from an assistant; rewrite descriptions where the model misuses them.

**Finished when:** results/inspector/DATE-transcript.md is committed, and Git history shows the descriptions revised at least once.

### M4. Write tools

Add create and update tools with validation and an explicit dry-run option.

**Finished when:** tests/test_write_tools.py passes for valid, invalid and dry-run calls.

### M5. Remote

Optional: Streamable HTTP transport, OAuth and a deploy to a small VPS.

**Finished when:** (Optional) README How to run documents the server over Streamable HTTP with auth.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js mcp ../mcp-project
cd ../mcp-project && git init
```

1. Create a project with the official Python SDK (version 2; v1 code that imports FastMCP needs the migration guide).

```
uv init
uv add "mcp[cli]"
```

2. Write server.py with MCPServer.

```
from mcp.server.mcpserver import MCPServer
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
    mcp.run()
```

3. Try it in the MCP Inspector.

```
npx @modelcontextprotocol/inspector uv run server.py
```

4. Add it to an MCP client (Claude Desktop, Claude Code or another) using the client's MCP server settings, pointing at the same command.

**Stretch:** Add OAuth and deploy it as a remote MCP server on a small VPS.

## Done when

- **D1.** An assistant answers questions about your data using your tools without being told which to call _(needs a real run)_  
  _Evidence:_ Client transcript in results/inspector/ where the question doesn't name the tool
- **D2.** Write tools refuse invalid input with a helpful error  
  _Evidence:_ tests/test_write_tools.py with invalid inputs asserting a readable error message
- **D3.** Tool results stay small enough not to flood the context window  
  _Evidence:_ Tests asserting result size caps (limit parameter, truncated fields) and sample sizes in results/

## Pitfalls and misconceptions

- **Returning whole files or tables.** Symptom in code: Tools return full note text or every row; no limit parameter
- **Vague tool names and descriptions.** Symptom in code: Tools called query or run with one-word docstrings
- **Writes without guardrails.** Symptom in code: Update or delete tools with no dry_run or confirm parameter
- **Following v1 tutorials with the v2 SDK.** Symptom in code: from mcp.server.fastmcp import FastMCP failing at import
- **Printing to stdout in a stdio server.** Symptom in code: print() in tool code corrupting the protocol stream
- **Passing untrusted text straight to the client.** Symptom in code: Tool results include raw note or web content with no delimiting, so instructions inside them reach the model (see the red-team project)

## Check your understanding

1. How does a model choose a tool, and what in your server influences that choice?
2. Why separate read and write tools rather than one tool with a mode flag?
3. What changes when the server moves from stdio to a remote transport?
4. How do you keep a tool result from flooding the context window?

## Reading

### Start here

- [Model Context Protocol introduction](https://modelcontextprotocol.io): Concepts: tools, resources, prompts, transports. _Covers: M1, M2, concepts_
- [Writing effective tools for agents (Anthropic)](https://www.anthropic.com/engineering/writing-tools-for-agents): How to design and evaluate tools for models. _Covers: M2, M3, tool design_

### Go deeper

- [MCP specification](https://modelcontextprotocol.io/specification): Protocol details; the Authorization and Transports sections cover the remote milestone. _Covers: M5, transports, authorization_

### Tools and docs

- [Python SDK v2 docs and migration guide](https://py.sdk.modelcontextprotocol.io/v2/migration/): What changed from FastMCP to MCPServer. _Covers: M2, SDK v2 API_
- [Python SDK](https://github.com/modelcontextprotocol/python-sdk): MCPServer, examples. _Covers: M2, M4, examples_
- [TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk): If you prefer Node. _Covers: alternative SDK_
- [MCP Inspector](https://github.com/modelcontextprotocol/inspector): Interactive testing tool. _Covers: M3, testing_

Repo conventions: see conventions.md.
