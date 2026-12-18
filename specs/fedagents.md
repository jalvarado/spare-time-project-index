# Coding agents in a regulated agency

- **id:** `fedagents` · **spec:** 1.2
- **Area:** AI & LLM apps · **Level:** Intermediate · **Time:** 3–4 weekends · **Cost:** $0 local with open-weight models, ~$10–30 API on an authorized tier
- **Technologies:** Claude Code, Codex CLI, Ollama, gpt-oss, Spec Kit, AGENTS.md, Agent Skills, Semgrep

Build a pilot kit for an agency's first agentic coding work: pick a deployment tier its rules allow, set up a harness with guardrails and audit logs, try spec-driven development and long-running loops, and measure the results.

## Why

Agencies want to try agentic coding but can only use tools their authorizing official has approved, and their code and data can't leave the authorization boundary. The practices that work best right now (a short AGENTS.md that maps a docs/ folder, specs before code, fresh-context loops with state kept in files, separate evaluators, sandboxes and audit logs) suit those limits well: they make agents predictable, reviewable and contained. This project builds a reusable pilot kit on a synthetic codebase that you can adapt to whichever deployment tier an agency allows: an authorized hosted tool, models in the agency's own GovCloud or Azure Government tenant, or local open-weight models with nothing leaving the machine.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. A tool-and-tier decision for a fictional agency: its constraints, the tools allowed in each deployment tier, and every authorization claim with its source and the date you checked it

- **Evidence:** docs/agency-profile.md (the fictional agency's constraints); docs/tool-matrix.md with one row per tool: tier, exact offering and models covered, authorization and impact level, source link, date checked; docs/adr/0001-tool-and-tier.md
- **Partial:** Tools listed without sources or dates, or no tiers
- **Met:** Three tiers, every authorization claim linked and dated, and a recommended tier with its reasons
- **Exceeded:** A second agency profile with stricter rules (no installs, no external AI) and how the recommendation changes

### G2. One harness-agnostic repo setup (AGENTS.md map, docs/, skills, deterministic checks, permissions, sandbox and audit hooks) that works with a hosted agent and a local open-weight agent (needs a real run)

- **Evidence:** AGENTS.md (about 100 lines or fewer) and docs/; .agents/skills/ or .claude/skills/ with at least one skill; Makefile check target; .claude/settings.json and Codex config with deny rules, sandbox and audit hook; logs/agent-audit.jsonl sample in results/runs/; results/runs/DATE-two-agents.md
- **Partial:** Instructions in one long file, or guardrails only in prompts
- **Met:** Short AGENTS.md map, one make check, guardrails in config, and the same task completed by a hosted and a local agent with audit entries for both
- **Exceeded:** Guardrails also packaged as managed settings and tested: a forbidden read or network call is blocked, shown in the log

### G3. A feature built spec-first (spec, plan, tasks, implementation) with requirements traced to tests, compared against a plan-mode-only build (needs a real run)

- **Evidence:** specs/ from Spec Kit (constitution, spec, plan, tasks); docs/traceability.md mapping each requirement to tests; results/sdd/DATE-compare.md comparing it with the plan-mode-only feature
- **Partial:** Spec generated but implementation drifted from it, or no comparison
- **Met:** Every requirement traced to a passing test, and the comparison covers effort, review findings and spec drift
- **Exceeded:** Spec updated through a later change, with the trace kept current, and a recommendation on when SDD is worth it

### G4. A long-running loop harness: initializer, feature list, progress file, fresh context per iteration, a budget, a sandbox with egress limited to the model endpoint, and a separate evaluator (needs a real run)

- **Evidence:** loop.sh, PROMPT.md, feature_list.json, progress.md; container config with egress limited to the model endpoint; evaluator prompt with read-only permissions; results/runs/DATE-loop.md with iteration logs, spend and stop reason
- **Partial:** Loop runs on the host, or the coding session marks its own features as passing
- **Met:** Loop runs in the sandbox with an iteration and spend cap, a separate evaluator updates feature_list.json, and one hour-long run is logged
- **Exceeded:** Loop resumes cleanly after a kill, and a planted prompt-injection file in the repo is caught or contained, shown in the log

### G5. A measured pilot: a task suite run on two deployment tiers, agent-written code scanned and reviewed, and a governance pack and readout written for an agency audience (needs a real run)

- **Evidence:** tasks/ with 10+ tasks and hidden tests; scripts/run_pilot.py; results/pilot/DATE-tiers.csv (task, tier, pass, minutes, tokens, review findings); Semgrep and gitleaks output; docs/pilot-readout.md; docs/governance/ (data-flow diagram, policy-as-code, audit sample, SSDF 800-218 mapping)
- **Partial:** One tier only, or pass rates without review findings
- **Met:** 10+ tasks on two tiers with pass rate, time, tokens and review findings, scans clean or findings fixed, and a one-page readout
- **Exceeded:** Three tiers, with repeated runs per task and a cost-per-accepted-change estimate

## Learning goals

- Harness engineering: AGENTS.md maps, skills, checks, sandboxes and hooks
- Spec-driven development and fresh-context loops with a separate evaluator
- Matching agent tooling to FedRAMP, agency boundaries and install limits

## Milestones

### M1. Constraints first

Write up a fictional agency: data categorization (no CUI or PII in the pilot), the tools on its approved list, egress rules, install rights and who signs off. Sort the options into three tiers: authorized hosted tool, model endpoint in the agency's own cloud tenant, local open-weight model. For each tool, record what exactly is authorized (offering, impact level, which models), with the link and date you checked.

**Finished when:** docs/agency-profile.md, docs/tool-matrix.md (linked and dated) and docs/adr/0001-tool-and-tier.md are committed.

### M2. Harness baseline

Build a small synthetic service with tests. Add a short AGENTS.md that points into docs/, one or two Agent Skills for repeatable tasks, a single `make check`, and guardrails as config: deny rules for secrets and network tools, sandboxing, and a hook that writes every tool call to an audit log. Run the same task with a hosted agent and a local one.

**Finished when:** AGENTS.md, a skill, make check and the guardrail config are committed, and results/runs/DATE-two-agents.md shows one task done by both agents with audit entries.

### M3. Spec-driven feature

Build one feature with Spec Kit (constitution, specify, plan, tasks, implement) and keep a table tracing each requirement to its tests. Build a second, similar feature with plan mode only, and compare effort, review findings and how much of the spec stayed true.

**Finished when:** specs/ and docs/traceability.md are committed, and results/sdd/DATE-compare.md compares the spec-first and plan-mode features.

### M4. Long-running loop

An initializer run writes a feature list (all failing) and a progress file. A loop then starts a fresh agent session per iteration that picks one feature, implements it, runs checks and updates progress, inside a container whose only egress is the model endpoint. A separate evaluator run, not the coder, marks features as passing. Cap iterations, turns and spend.

**Finished when:** loop.sh and the container config are committed, and results/runs/DATE-loop.md records a capped run with the evaluator's decisions.

### M5. Pilot and readout

Write 10+ small tasks with hidden tests. Run them on two tiers (for example a hosted frontier model and a local open-weight model) with the same harness. Measure pass rate, review findings, time and tokens; scan agent-written code with Semgrep and gitleaks. Finish with a one-page readout and a governance pack: data-flow diagram, policy-as-code, audit-log sample and an SSDF mapping.

**Finished when:** results/pilot/DATE-tiers.csv, the scan output, docs/pilot-readout.md and docs/governance/ are committed.

## Getting started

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
- Specs live in specs/; update the spec when behaviour changes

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

8. Start the spec-driven feature with Spec Kit, then run its commands inside your agent in order. Repeat implement and converge until it reports Converged.

```
uv tool install specify-cli
specify init permits-feature --integration claude   # or: codex
# then, in Claude Code (in Codex, type $ instead of /):
# /speckit-constitution  /speckit-specify  /speckit-plan  /speckit-tasks  /speckit-implement  /speckit-converge
```

9. The loop: state lives in files and Git, each iteration starts fresh, and there's always a stop condition. In -p mode nobody can answer a prompt, so any call that needs approval is denied: accept edits and list the few commands the loop needs (allow rules in the project's settings are ignored until you've trusted the folder in an interactive session). The spend cap is per iteration and based on an estimate, so the most a run should cost is about MAX_ITER times MAX_USD. Run it only inside a container whose egress is limited to the model endpoint (Anthropic's reference devcontainer has a firewall script to start from).

```
#!/usr/bin/env bash
# loop.sh: one feature per iteration, fresh context each time
set -euo pipefail
MAX_ITER="${MAX_ITER:-10}"
MAX_USD="${MAX_USD:-1.00}"   # per iteration
mkdir -p logs
for i in $(seq 1 "$MAX_ITER"); do
  if jq -e 'all(.[]; .passes)' feature_list.json > /dev/null; then
    echo "all features pass"; break
  fi
  echo "== iteration $i $(date -u +%FT%TZ)" | tee -a logs/loop.log
  claude -p "$(cat PROMPT.md)" --max-turns 40 --max-budget-usd "$MAX_USD" \
    --permission-mode acceptEdits \
    --allowedTools "Bash(make check)" "Bash(git add *)" "Bash(git commit *)" \
    --output-format stream-json --verbose < /dev/null > "logs/iter-$i.jsonl" || true
  make check >> logs/loop.log 2>&1 || echo "checks failing after iteration $i" | tee -a logs/loop.log
done
```

10. Have a separate evaluator, not the coding session, decide when a feature passes: a fresh session with read-only permissions that runs the checks and reviews the diff against the spec, then updates feature_list.json. Then scan everything the agents wrote. In an offline tier, use rule files you've downloaded in advance, since Semgrep's registry configs need network.

```
semgrep scan --config p/python --config p/secrets --error
gitleaks git . --no-banner   # commit history
gitleaks dir . --no-banner   # files on disk
```

**Stretch:** Package the harness as an agency starter kit: a devcontainer with an egress firewall, managed settings, skills and a pilot readout template.

## Done when

- **D1.** You can hand an agency a one-page tool-and-tier recommendation where every authorization claim has a source and a date  
  _Evidence:_ docs/tool-matrix.md and docs/adr/0001-tool-and-tier.md, with every authorization claim linked and dated
- **D2.** The same repo runs a task with a hosted agent and a local open-weight agent, with the same guardrails enforced from config _(needs a real run)_  
  _Evidence:_ results/runs/DATE-two-agents.md showing the same task done by a hosted and a local agent, with the shared config and audit entries for both
- **D3.** A loop ran unattended for an hour in a sandbox, finished or stopped at its budget, and every action is in the audit log _(needs a real run)_  
  _Evidence:_ results/runs/DATE-loop.md with the loop's start and stop times (60+ minutes), stop reason, spend, and the matching logs/agent-audit.jsonl excerpt
- **D4.** You can show with numbers where agents helped on your task suite, where they didn't, and what the review caught _(needs a real run)_  
  _Evidence:_ results/pilot/DATE-tiers.csv and docs/pilot-readout.md stating where agents helped, where they didn't, and what review and scans caught

## Pitfalls and misconceptions

- **Treating a vendor's FedRAMP claim as covering the whole product.** Symptom in code: The tool matrix marks a product authorized without naming the exact offering, impact level, models and source date (for example, an enterprise plan that isn't the government offering, or Copilot judged by its FedRAMP-models policy without checking the platform's own listing)
- **One giant instruction file.** Symptom in code: AGENTS.md runs to hundreds of lines, with rules repeated across files and commands that no longer work
- **Guardrails written as prompts instead of config.** Symptom in code: "Never read .env" appears in AGENTS.md, but no deny rule, sandbox or managed setting enforces it; web and MCP tools stay enabled in an offline tier
- **Loops without limits or a sandbox.** Symptom in code: loop.sh has no iteration cap, spend cap or stop condition, or skips permissions on the host instead of in a container
- **Letting the coder grade itself.** Symptom in code: The same session writes the code and sets passes to true, or failing features are edited out of feature_list.json
- **Specs as ceremony.** Symptom in code: Spec files generated in bulk, never updated after implementation, with no link from requirements to tests

## Check your understanding

1. An agency allows only a FedRAMP Moderate chat assistant and no installs. What agentic coding practices can you still introduce, and what is off the table?
2. Why does a loop with a fresh context each iteration and state kept in files often beat one long session, and what does it cost?
3. What does a sandbox stop that a permission rule doesn't, and the other way round?
4. When is spec-driven development worth its overhead, and when does it turn into instruction bloat?
5. Which agent actions belong in the audit log you'd show an assessor, and why those?

## Reading

### Start here

- [Effective harnesses for long-running agents (Anthropic)](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents): Initializer, feature list, progress file and one feature per session. _Covers: M4, harness design, feature lists, progress files_
- [Harness engineering: Codex in an agent-first world (OpenAI)](https://openai.com/index/harness-engineering/): AGENTS.md as a short map, docs/ as the system of record, observability for agents. _Covers: M2, AGENTS.md, docs as system of record, agent observability_
- [Effective context engineering for AI agents (Anthropic)](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents): Why context is a budget, and how to spend it. _Covers: M2, M4, context engineering_
- [Claude Code best practices](https://code.claude.com/docs/en/best-practices): Explore, plan, code, commit; keeping context small. _Covers: M2, M3, plan mode, workflow_
- [Careful adoption of agentic AI services (CISA, NSA and partners)](https://www.cyber.gov.au/publication/careful-adoption-of-agentic-ai-services): Joint 2026 guidance: least privilege, no broad access to sensitive data. _Covers: M1, M5, federal guidance, least privilege_

### Go deeper

- [Harness design for long-running application development (Anthropic)](https://www.anthropic.com/engineering/harness-design-long-running-apps): Planner, generator and a separate evaluator. _Covers: M4, separate evaluator, planner and generator_
- [Understanding spec-driven development: Kiro, spec-kit and Tessl (Martin Fowler's site)](https://www.martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html): What SDD tools actually do, and their costs. _Covers: M3, spec-driven development_
- [Ralph loop (Thoughtworks Technology Radar)](https://www.thoughtworks.com/radar/techniques/ralph-loop): Fresh-context loops: why they work and what they cost. _Covers: M4, loops, fresh context_
- [GitHub Spec Kit (Thoughtworks Technology Radar)](https://www.thoughtworks.com/radar/languages-and-frameworks/github-spec-kit): Field reports on instruction bloat and verbose specs. _Covers: M3, spec-driven development, instruction bloat_
- [OMB M-25-21: Accelerating federal use of AI](https://www.whitehouse.gov/wp-content/uploads/2025/02/M-25-21-Accelerating-Federal-Use-of-AI-through-Innovation-Governance-and-Public-Trust.pdf): Agency AI governance, generative AI policies and code sharing. _Covers: M1, OMB policy, AI governance_
- [White House release on M-25-21 and M-25-22](https://www.whitehouse.gov/articles/2025/04/white-house-releases-new-policies-on-federal-agency-ai-use-and-procurement/): Summary of the use and acquisition memos. _Covers: M1, OMB policy, acquisition_
- [NIST SP 800-218: Secure Software Development Framework (SSDF)](https://csrc.nist.gov/pubs/sp/800/218/final): Secure development practices to map the pilot against; a Rev. 1 draft came out in December 2025. _Covers: M5, SSDF, secure development_
- [NIST SP 800-218A: SSDF profile for generative AI](https://csrc.nist.gov/pubs/sp/800/218/a/final): Adds practices for building AI models; relevant if the agency trains or tunes one. _Covers: M5, SSDF, AI model development_
- [CAISI request for information on securing AI agent systems (NIST)](https://www.nist.gov/news-events/news/2026/01/caisi-issues-request-information-about-securing-ai-agent-systems): Agent hijacking and deployment-time controls. _Covers: M4, M5, agent hijacking, deployment controls_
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
- [Claude Code managed settings](https://code.claude.com/docs/en/managed-settings): Central policy, and which lists users can still add to. _Covers: M2, M5, policy as code_
- [Claude Code sandboxing](https://code.claude.com/docs/en/sandboxing): What the sandbox enforces, and its limits. _Covers: M2, M4, sandboxing_
- [Claude Code sandbox environments](https://code.claude.com/docs/en/sandbox-environments): Containers and VMs, for when the built-in sandbox isn't enough. _Covers: M4, isolation, containers_
- [Claude Code hooks](https://code.claude.com/docs/en/hooks): Running your own code on every tool call. _Covers: M2, audit logging_
- [Codex sandboxing](https://developers.openai.com/codex/concepts/sandboxing): Read-only and workspace-write modes, network off by default. _Covers: M2, sandboxing, network isolation_
- [Codex approvals and security](https://developers.openai.com/codex/agent-approvals-security): Approval policies and when to use each. _Covers: M2, approvals_
- [Codex hooks](https://learn.chatgpt.com/docs/hooks): Hook events, config files and the trust step. _Covers: M2, audit logging_
- [Codex CLI](https://github.com/openai/codex): Open-source agent that also runs local models via Ollama. _Covers: M2, M5, local tier, open-source agent_
- [Ollama context length](https://docs.ollama.com/context-length): How to set it, and the size recommended for agents. _Covers: M2, local tier, context window_
- [OpenCode](https://github.com/anomalyco/opencode): Alternative open-source agent for local models. _Covers: M2, local tier, open-source agent_
- [AGENTS.md](https://github.com/agentsmd/agents.md): The shared format for agent instructions. _Covers: M2, AGENTS.md_
- [Agent Skills (Agentic AI Foundation)](https://aaif.io/projects/agent-skills): Reusable instructions loaded only when needed. _Covers: M2, skills_
- [GitHub Spec Kit](https://github.com/github/spec-kit): Spec, plan, tasks, implement. _Covers: M3, spec-driven development_
- [Claude Code devcontainer](https://github.com/anthropics/claude-code): Reference devcontainer with an egress firewall in .devcontainer/. _Covers: M4, devcontainer, egress firewall_
- [AgentDojo in Inspect Evals (UK AI Security Institute)](https://github.com/UKGovernmentBEIS/inspect_evals/tree/main/src/inspect_evals/agentdojo): Agent hijacking evaluations; replaces NIST's archived AgentDojo-Inspect. _Covers: M4, agent hijacking, evaluation_
- [Semgrep](https://github.com/semgrep/semgrep): Static analysis for agent-written code. _Covers: M5, code scanning_
- [gitleaks](https://github.com/gitleaks/gitleaks): Secret scanning. _Covers: M5, secret scanning_

Learning path: AI engineer (previous: redteam, next: none).

Repo conventions: see conventions.md.
