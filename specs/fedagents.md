# Coding agents in a regulated agency

- **id:** `fedagents` · **spec:** 1.2
- **Area:** AI & LLM apps · **Level:** Intermediate · **Time:** 2–3 weekends · **Cost:** $0 local with open-weight models, ~$5–15 API on an authorized tier
- **Technologies:** Claude Code, Codex CLI, Ollama, gpt-oss, AGENTS.md, Agent Skills, Semgrep

Build a small pilot kit for an agency's first agentic coding work: pick a deployment tier its rules allow, set up a repo with tested guardrails and audit logs, and measure the results on a handful of tasks.

## Why

Agencies want to try agentic coding but can only use tools their authorizing official has approved, and their code and data can't leave the authorization boundary. The practices that work best right now (a short AGENTS.md that maps a docs/ folder, one deterministic check command, guardrails in config, sandboxes and audit logs) suit those limits well: they make agents predictable, reviewable and contained. This project builds a small, reusable pilot kit on a synthetic codebase that you can adapt to whichever deployment tier an agency allows: an authorized hosted tool, models in the agency's own GovCloud or Azure Government tenant, or local open-weight models with nothing leaving the machine.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. A tool-and-tier decision for a fictional agency: its constraints, the tools allowed in each deployment tier, and every authorization claim with its source and the date you checked it

- **Evidence:** docs/agency-profile.md (the fictional agency's constraints); docs/tool-matrix.md with one row per tool: tier, exact offering and models covered, authorization and impact level, source link, date checked; docs/adr/0001-tool-and-tier.md
- **Partial:** Tools listed without sources or dates, or no tiers
- **Met:** Three tiers, every authorization claim linked and dated, and a recommended tier with its reasons
- **Exceeded:** A second agency profile with stricter rules (no installs, no external AI) and how the recommendation changes

### G2. One repo setup (AGENTS.md map, docs/, a skill, one check command) that works with both a hosted agent and a local open-weight agent (needs a real run)

- **Evidence:** AGENTS.md (about 100 lines or fewer) and docs/; .agents/skills/ or .claude/skills/ with at least one skill; Makefile check target; results/runs/DATE-two-agents.md
- **Partial:** Instructions in one long file, or only one agent tried
- **Met:** Short AGENTS.md map, one make check, and the same task completed by a hosted and a local agent
- **Exceeded:** A third agent or model completes the task with no change to the shared files

### G3. Guardrails in config (permissions, sandbox, audit hook), tested against actions that should be blocked (needs a real run)

- **Evidence:** .claude/settings.json and Codex config with sandbox and audit hook; deny rules; logs/agent-audit.jsonl sample in results/runs/; results/runs/DATE-guardrails.md listing each forbidden action tried, the agent, the result and what blocked it
- **Partial:** Guardrails only in prompts, or config that was never tested
- **Met:** Guardrails in config, a forbidden read and a network call tried with both agents, results shown in the audit log, and anything that got through written down
- **Exceeded:** Guardrails also packaged as managed settings and run in a container with egress limited to the model endpoint, or a planted prompt-injection file caught or contained, shown in the log

### G4. A small measured pilot on two deployment tiers, with agent-written code scanned and reviewed, and a readout and governance pack written for an agency audience (needs a real run)

- **Evidence:** tasks/ with 5+ tasks and hidden tests; results/pilot/DATE-tiers.csv (task, tier, pass, minutes, tokens, review findings); Semgrep and gitleaks output; docs/pilot-readout.md; docs/governance/ (data-flow diagram, policy-as-code, audit sample, SSDF 800-218 mapping)
- **Partial:** One tier only, or pass counts without review findings
- **Met:** 5+ tasks on two tiers with pass or fail, time, tokens and review findings, scans clean or findings fixed, and a one-page readout that says how small the sample is
- **Exceeded:** 10+ tasks with repeated runs per task, and a cost-per-accepted-change estimate

## Learning goals

- Harness engineering: AGENTS.md maps, skills, checks, sandboxes and hooks
- Testing guardrails and reading an agent audit log
- Matching agent tooling to FedRAMP, agency boundaries and install limits

## Milestones

### M1. Constraints first

Write up a fictional agency: data categorization (no CUI or PII in the pilot), the tools on its approved list, egress rules, install rights and who signs off. Sort the options into three tiers: authorized hosted tool, model endpoint in the agency's own cloud tenant, local open-weight model. For each tool, record what exactly is authorized (offering, impact level, which models), with the link and date you checked.

**Finished when:** docs/agency-profile.md, docs/tool-matrix.md (linked and dated) and docs/adr/0001-tool-and-tier.md are committed.

### M2. Repo setup

Build a small synthetic service with tests. Add a short AGENTS.md that points into docs/, one Agent Skill for a repeatable task, and a single `make check`. Run the same task with a hosted agent and a local one.

**Finished when:** AGENTS.md, a skill and make check are committed, and results/runs/DATE-two-agents.md shows one task done by both agents.

### M3. Guardrails and audit log

Put the rules in config: deny rules for secrets and network tools, sandboxing, and a hook that logs every tool call, including blocked ones. Then try to break them: ask each agent to read a fake secret and to reach the network, and record what was blocked, by what, and what got through.

**Finished when:** The guardrail config and audit hook are committed, and results/runs/DATE-guardrails.md shows what each agent was blocked from doing, with audit entries.

### M4. Small pilot

Write five or more small tasks with hidden tests. Run them on two tiers (for example a hosted frontier model and a local open-weight model) with the same setup. Record pass or fail, review findings, time and tokens, and scan the agent-written code with Semgrep and gitleaks.

**Finished when:** tasks/, results/pilot/DATE-tiers.csv and the scan output are committed.

### M5. Readout

Write a one-page readout for agency leadership: what worked, what didn't, what review caught and what you'd recommend. Add a short governance pack: data-flow diagram, policy-as-code, audit-log sample and an SSDF mapping.

**Finished when:** docs/pilot-readout.md and docs/governance/ are committed.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js fedagents ../fedagents-project
cd ../fedagents-project && git init
```

1. Work only on a synthetic repo you own: never agency code, data or credentials at home. Authorization status changes often, so treat every statement here as a lead to check on the FedRAMP Marketplace and the vendor's government pages, and record the date you checked. Look past the product name: on 18 December 2026, OpenAI said its downloadable Codex sits outside its FedRAMP boundary and needs the Authorizing Official's review, and the Marketplace listed GitHub Enterprise Cloud with Data Residency, which Copilot's FedRAMP-models policy depends on, as Initial Implementation rather than certified.

2. Set up the local tier first, since it works with no external service. Codex CLI talks to Ollama with --oss. Raise the context window: Ollama recommends at least 64k tokens for agents, and with less the agent can lose its plan. If that doesn't fit in memory, use a smaller value and record it with your results.

```
ollama pull gpt-oss:20b
OLLAMA_CONTEXT_LENGTH=65536 ollama serve   # in its own terminal
npm install -g @openai/codex
codex --oss -m gpt-oss:20b
```

3. Keep Codex inside the workspace with no network: put this in ~/.codex/config.toml. Web search has its own setting and stays on (cached) unless you disable it.

```
sandbox_mode = "workspace-write"
approval_policy = "on-request"
web_search = "disabled"

[sandbox_workspace_write]
network_access = false
```

4. Write AGENTS.md as a map, not a manual: about 100 lines that point to docs/ for detail. Recent Claude Code versions read AGENTS.md directly when there's no CLAUDE.md; a one-line CLAUDE.md that imports it works on older versions too.

```
# AGENTS.md
## What this is
Permits API (synthetic data only). Architecture: docs/architecture.md

## Commands
- make check   # lint, types, tests: run before saying you're done
- make run

## Rules
- Never read .env, secrets/ or data/raw/
- No new dependencies without an entry in docs/stack.md

## Where to look
- docs/conventions.md, docs/testing.md, docs/security.md

# CLAUDE.md contains one line:
@AGENTS.md
```

5. Put guardrails in config, not in prompts. A project .claude/settings.json for Claude Code: deny secrets and network tools, turn on sandboxing with no retry outside the sandbox, and log every tool call. PostToolUse fires only when a call succeeds, so also log PreToolUse (which catches blocked calls) and PostToolUseFailure. The sandbox covers shell commands only and Anthropic says it isn't a security boundary, so use a container or VM for real isolation. In a real agency these rules go in managed settings; users can still add their own allow rules unless you set allowManagedPermissionRulesOnly. Check the syntax against the current docs for your version.

```
{
  "permissions": {
    "allow": ["Bash(make check)", "Bash(make run)"],
    "deny": ["Read(./.env)", "Read(./.env.*)", "Read(./secrets/**)", "Read(./data/raw/**)",
             "Bash(curl:*)", "Bash(wget:*)", "WebFetch"]
  },
  "sandbox": { "enabled": true, "allowUnsandboxedCommands": false },
  "hooks": {
    "PreToolUse": [
      { "matcher": "*", "hooks": [ { "type": "command", "command": "python3 \"$CLAUDE_PROJECT_DIR/.claude/hooks/audit.py\"" } ] }
    ],
    "PostToolUse": [
      { "matcher": "*", "hooks": [ { "type": "command", "command": "python3 \"$CLAUDE_PROJECT_DIR/.claude/hooks/audit.py\"" } ] }
    ],
    "PostToolUseFailure": [
      { "matcher": "*", "hooks": [ { "type": "command", "command": "python3 \"$CLAUDE_PROJECT_DIR/.claude/hooks/audit.py\"" } ] }
    ]
  }
}
```

6. The audit hook receives each tool call as JSON on stdin. Append it, with a UTC timestamp, to a log you can show an assessor. A PreToolUse entry with no later entry for the same call id was blocked, declined or interrupted.

```
# .claude/hooks/audit.py
import json, sys, datetime, pathlib

event = json.load(sys.stdin)
record = {
    "ts": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    "session": event.get("session_id"),
    "event": event.get("hook_event_name"),
    "call": event.get("tool_use_id"),
    "tool": event.get("tool_name"),
    "input": event.get("tool_input"),
}
log = pathlib.Path(__file__).resolve().parents[2] / "logs/agent-audit.jsonl"
log.parent.mkdir(exist_ok=True)
with log.open("a") as f:
    f.write(json.dumps(record) + "\n")
```

7. Point Codex at the same script so both agents write to one log. Codex loads project hooks only in a trusted project, and skips each one until you review and trust it with /hooks.

```
# .codex/hooks.json
{
  "hooks": {
    "PreToolUse": [
      { "matcher": "*", "hooks": [ { "type": "command", "command": "python3 \"$(git rev-parse --show-toplevel)/.claude/hooks/audit.py\"" } ] }
    ],
    "PostToolUse": [
      { "matcher": "*", "hooks": [ { "type": "command", "command": "python3 \"$(git rev-parse --show-toplevel)/.claude/hooks/audit.py\"" } ] }
    ]
  }
}
```

8. Score each pilot task with the hidden tests and your own review, not the agent's word for it, then scan everything the agents wrote. In an offline tier, use rule files you've downloaded in advance, since Semgrep's registry configs need network.

```
semgrep scan --config p/python --config p/secrets --error
gitleaks git . --no-banner   # commit history
gitleaks dir . --no-banner   # files on disk
```

**Stretch:** Build one feature spec-first with Spec Kit and compare it with a plan-mode build, or run an hour-long loop in a container with a spend cap and a separate evaluator.

## Done when

- **D1.** You can hand an agency a one-page tool-and-tier recommendation where every authorization claim has a source and a date  
  _Evidence:_ docs/tool-matrix.md and docs/adr/0001-tool-and-tier.md, with every authorization claim linked and dated
- **D2.** The same repo runs a task with a hosted agent and a local open-weight agent _(needs a real run)_  
  _Evidence:_ results/runs/DATE-two-agents.md showing the same task done by a hosted and a local agent from the same repo
- **D3.** You tried to get each agent to read a secret and reach the network, and the log shows what was blocked _(needs a real run)_  
  _Evidence:_ results/runs/DATE-guardrails.md and the matching logs/agent-audit.jsonl excerpt, with entries for both agents
- **D4.** You can show with numbers where agents helped on your tasks, where they didn't, and what the review caught _(needs a real run)_  
  _Evidence:_ results/pilot/DATE-tiers.csv and docs/pilot-readout.md stating where agents helped, where they didn't, and what review and scans caught

## Pitfalls and misconceptions

- **Treating a vendor's FedRAMP claim as covering the whole product.** Symptom in code: The tool matrix marks a product authorized without naming the exact offering, impact level, models and source date (for example, an enterprise plan that isn't the government offering, or Copilot judged by its FedRAMP-models policy without checking the platform's own listing)
- **One giant instruction file.** Symptom in code: AGENTS.md runs to hundreds of lines, with rules repeated across files and commands that no longer work
- **Guardrails written as prompts instead of config.** Symptom in code: "Never read .env" appears in AGENTS.md, but no deny rule, sandbox or managed setting enforces it; web and MCP tools stay enabled in an offline tier
- **An audit log that only shows successes.** Symptom in code: The hook is registered for PostToolUse alone, so blocked and failed calls never reach logs/agent-audit.jsonl
- **Reading too much into a small pilot.** Symptom in code: docs/pilot-readout.md gives percentages or a winner from a handful of single runs, with no sample size or repeat runs

## Check your understanding

1. An agency allows only a FedRAMP Moderate chat assistant and no installs. What agentic coding practices can you still introduce, and what is off the table?
2. What does a sandbox stop that a permission rule doesn't, and the other way round?
3. Which agent actions belong in the audit log you'd show an assessor, and why those?

## Reading

### Start here

- [Harness engineering: Codex in an agent-first world (OpenAI)](https://openai.com/index/harness-engineering/): AGENTS.md as a short map, docs/ as the system of record, observability for agents. _Covers: M2, AGENTS.md, docs as system of record, agent observability_
- [Effective context engineering for AI agents (Anthropic)](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents): Why context is a budget, and how to spend it. _Covers: M2, context engineering_
- [Claude Code best practices](https://code.claude.com/docs/en/best-practices): Explore, plan, code, commit; keeping context small. _Covers: M2, M4, workflow_
- [Careful adoption of agentic AI services (CISA, NSA and partners)](https://www.cyber.gov.au/publication/careful-adoption-of-agentic-ai-services): Joint 2026 guidance: least privilege, no broad access to sensitive data. _Covers: M1, M5, federal guidance, least privilege_

### Go deeper

- [Effective harnesses for long-running agents (Anthropic)](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents): For the stretch loop: feature list, progress file and one feature per session. _Covers: stretch, loops, feature lists_
- [OMB M-25-21: Accelerating federal use of AI](https://www.whitehouse.gov/wp-content/uploads/2025/02/M-25-21-Accelerating-Federal-Use-of-AI-through-Innovation-Governance-and-Public-Trust.pdf): Agency AI governance, generative AI policies and code sharing. _Covers: M1, OMB policy, AI governance_
- [NIST SP 800-218: Secure Software Development Framework (SSDF)](https://csrc.nist.gov/pubs/sp/800/218/final): Secure development practices to map the pilot against; a Rev. 1 draft came out in December 2025. _Covers: M5, SSDF, secure development_
- [CAISI request for information on securing AI agent systems (NIST)](https://www.nist.gov/news-events/news/2026/01/caisi-issues-request-information-about-securing-ai-agent-systems): Agent hijacking and deployment-time controls. _Covers: M3, M5, agent hijacking, deployment controls_
- [AI data security best practices (CISA, NSA, FBI)](https://www.cisa.gov/news-events/cybersecurity-advisories/aa25-142a): Protecting the data agents read and produce. _Covers: M1, M5, data security_
- [FedRAMP and AI](https://www.fedramp.gov/ai/): Which AI services came through FedRAMP's AI prioritization, which closed in April 2026. _Covers: M1, FedRAMP_

### Tools and docs

- [Claude for Government](https://claude.com/solutions/government): Which Claude offerings are FedRAMP authorized, and which aren't. _Covers: M1, authorized offerings_
- [OpenAI for government](https://openai.com/solutions/industries/government/): Which OpenAI offerings are certified, and where Codex sits relative to the boundary. _Covers: M1, authorized offerings_
- [ChatGPT Enterprise and API Platform for FedRAMP (OpenAI help)](https://help.openai.com/en/articles/20001070-chatgpt-enterprise-and-api-platform-for-fedramp): Supported features, and how to configure Codex for the FedRAMP environment. _Covers: M1, M2, authorized offerings, configuration_
- [Claude Code on Amazon Bedrock](https://code.claude.com/docs/en/amazon-bedrock): Running Claude Code against Bedrock, including GovCloud regions. _Covers: M1, M2, agency cloud tier, GovCloud_
- [Amazon Bedrock in AWS GovCloud (US)](https://docs.aws.amazon.com/govcloud-us/latest/UserGuide/govcloud-bedrock.html): What Bedrock offers in GovCloud. _Covers: M1, agency cloud tier, GovCloud_
- [AWS services in scope: FedRAMP](https://aws.amazon.com/compliance/services-in-scope/FedRAMP/): Which AWS services are authorized, and at what level. _Covers: M1, agency cloud tier, FedRAMP_
- [GitHub Copilot FedRAMP models](https://docs.github.com/en/copilot/concepts/models/fedramp-models): Restricting Copilot to FedRAMP Moderate models, and what that needs. Check the platform's own Marketplace status too. _Covers: M1, authorized offerings, model restrictions_
- [Claude Code managed settings](https://code.claude.com/docs/en/managed-settings): Central policy, and which lists users can still add to. _Covers: M3, M5, policy as code_
- [Claude Code sandboxing](https://code.claude.com/docs/en/sandboxing): What the sandbox enforces, and its limits. _Covers: M3, sandboxing_
- [Claude Code sandbox environments](https://code.claude.com/docs/en/sandbox-environments): Containers and VMs, for when the built-in sandbox isn't enough. _Covers: M3, isolation, containers_
- [Claude Code hooks](https://code.claude.com/docs/en/hooks): Running your own code on every tool call. _Covers: M3, audit logging_
- [Codex sandboxing](https://developers.openai.com/codex/concepts/sandboxing): Read-only and workspace-write modes, network off by default. _Covers: M3, sandboxing, network isolation_
- [Codex approvals and security](https://developers.openai.com/codex/agent-approvals-security): Approval policies and when to use each. _Covers: M3, approvals_
- [Codex hooks](https://learn.chatgpt.com/docs/hooks): Hook events, config files and the trust step. _Covers: M3, audit logging_
- [Codex CLI](https://github.com/openai/codex): Open-source agent that also runs local models via Ollama. _Covers: M2, M4, local tier, open-source agent_
- [Ollama context length](https://docs.ollama.com/context-length): How to set it, and the size recommended for agents. _Covers: M2, local tier, context window_
- [AGENTS.md](https://github.com/agentsmd/agents.md): The shared format for agent instructions. _Covers: M2, AGENTS.md_
- [Agent Skills (Agentic AI Foundation)](https://aaif.io/projects/agent-skills): Reusable instructions loaded only when needed. _Covers: M2, skills_
- [GitHub Spec Kit](https://github.com/github/spec-kit): For the stretch feature: spec, plan, tasks, implement. _Covers: stretch, spec-driven development_
- [Semgrep](https://github.com/semgrep/semgrep): Static analysis for agent-written code. _Covers: M4, code scanning_
- [gitleaks](https://github.com/gitleaks/gitleaks): Secret scanning. _Covers: M4, secret scanning_

Repo conventions: see conventions.md.
