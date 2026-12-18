// Builds specs/*.json and specs/*.md from the page data. Run: node tools/build-specs.js
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
global.window = {};
for (const f of ["guides-ai", "guides-ml", "guides-data", "guides-arch", "guides-gaps", "conventions", "evals-ai", "evals-ml", "evals-data", "evals-arch"])
  require(path.join(root, f + ".js"));
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const grab = (start, end) => { const i = html.indexOf(start), j = html.indexOf(end, i); return html.slice(i + start.length - 1, j + 1); };
const AREAS = Function("return " + grab("const AREAS={", "};\nconst P=") )();
const P = Function("return " + grab("const P=[", "];\nconst PATHS"))();
const PATHS = Function("return " + grab("const PATHS=[", "];\nconst byId"))();
const { G, E, CONV } = window;
const SPEC_VERSION = "1.2";
const out = path.join(root, "specs");
fs.mkdirSync(out, { recursive: true });

const groups = { start: "Start here", deep: "Go deeper", docs: "Tools and docs" };
const index = [];
for (const p of P) {
  const g = G[p.id], e = E[p.id];
  const pa = PATHS.find(x => x.s.includes(p.id));
  const pos = pa ? pa.s.indexOf(p.id) : -1;
  const spec = {
    spec_version: SPEC_VERSION,
    id: p.id, title: p.t, area: AREAS[p.a].n, level: p.l, time: p.w,
    cost: p.cs, cost_band: ["free", "low", "medium"][p.c] || "unknown",
    summary: p.s, why: g.why, technologies: p.tech, learning_goals: p.g,
    goals: g.goals.map((t, k) => ({ id: `G${k + 1}`, text: t, needs_real_run: e.r.includes(`G${k + 1}`), evidence: e.g[k][0],
      rubric: { not_started: "None of this goal's own evidence exists in the repo.", partial: e.g[k][1], met: e.g[k][2], exceeded: e.g[k][3] } })),
    milestones: g.phases.map((x, k) => ({ id: `M${k + 1}`, title: x[0], description: x[1], finished_when: e.m[k] })),
    done_when: g.done.map((t, k) => ({ id: `D${k + 1}`, text: t, needs_real_run: e.r.includes(`D${k + 1}`), evidence: e.d[k] })),
    getting_started: g.start.map(([text, code], k) => ({ step: k + 1, text, code: code || null })),
    reading: Object.entries(g.read).flatMap(([grp, l]) => l.map(([title, url, note]) => ({ title, url, note, group: groups[grp], covers: e.t[url] || [] }))),
    pitfalls: e.p.map(([pitfall, symptom]) => symptom.startsWith("Runtime only: ") ? { pitfall, symptom_at_runtime: symptom.slice(14) } : { pitfall, symptom_in_code: symptom }),
    questions: e.q,
    stretch: p.x,
    learning_path: pa ? { name: pa.t, previous: pa.s[pos - 1] || null, next: pa.s[pos + 1] || null } : null,
    conventions: "conventions.json",
    rubric_rule: CONV.rubric_note,
    rating_rules: CONV.rubric_rules,
    ...(p.id === "redteam" ? { agent_limits: CONV.redteam_limit } : {})
  };
  fs.writeFileSync(path.join(out, p.id + ".json"), JSON.stringify(spec, null, 2) + "\n");
  fs.writeFileSync(path.join(out, p.id + ".md"), toMd(spec));
  index.push({ id: p.id, title: p.t, area: spec.area, level: p.l, cost_band: spec.cost_band, json: p.id + ".json", markdown: p.id + ".md" });
}
fs.writeFileSync(path.join(out, "index.json"), JSON.stringify({ spec_version: SPEC_VERSION, conventions: "conventions.json",
  learning_paths: PATHS.map(x => ({ name: x.t, description: x.d, projects: x.s })), projects: index }, null, 2) + "\n");
fs.writeFileSync(path.join(out, "conventions.json"), JSON.stringify({ spec_version: SPEC_VERSION, ...CONV,
  layout: CONV.layout.map(([p, d]) => ({ path: p, purpose: d })), levels: CONV.levels.map(([l, d]) => ({ level: l, meaning: d })) }, null, 2) + "\n");
fs.writeFileSync(path.join(out, "conventions.md"), [
  `# Repo conventions (spec ${SPEC_VERSION})`, "", "## Layout", "", "| Path | Purpose |", "|---|---|",
  ...CONV.layout.map(([p, d]) => `| \`${p}\` | ${d} |`), "", "## Results files", "", CONV.result_header, "", ...CONV.results_rules.map((r, i) => `${i + 1}. ${r}`), "", "Example `.meta.json`:", "", "```json", CONV.meta_example, "```", "",
  "## Run logs (results/runs/)", "", ...CONV.runlog_rules.map((r, i) => `${i + 1}. ${r}`), "", "Template:", "", "````markdown", CONV.runlog_template, "````", "",
  "## Evidence levels", "", ...CONV.levels.map(([l, d]) => `- **${l}**: ${d}`), "", "## Rating rules", "", ...CONV.rubric_rules.map(r => `- ${r}`), "",
  "## When a run isn't possible", "", ...CONV.runtime_rules.map((r, i) => `${i + 1}. ${r}`), "",
  "## Red-team project: review only, don't attack", "", ...CONV.redteam_limit.map(r => `- ${r}`), ""].join("\n"));
console.log(`wrote ${index.length} project specs + index + conventions`);

function toMd(s) {
  const L = [];
  L.push(`# ${s.title}`, "", `- **id:** \`${s.id}\` · **spec:** ${s.spec_version}`, `- **Area:** ${s.area} · **Level:** ${s.level} · **Time:** ${s.time} · **Cost:** ${s.cost}`,
    `- **Technologies:** ${s.technologies.join(", ")}`, "", s.summary, "", "## Why", "", s.why, "", "## Goals and rubric", "", `_${s.rubric_rule}_`, "");
  for (const g of s.goals) L.push(`### ${g.id}. ${g.text}${g.needs_real_run ? " (needs a real run)" : ""}`, "", `- **Evidence:** ${g.evidence}`, `- **Partial:** ${g.rubric.partial}`, `- **Met:** ${g.rubric.met}`, `- **Exceeded:** ${g.rubric.exceeded}`, "");
  L.push("## Learning goals", "", ...s.learning_goals.map(x => `- ${x}`), "", "## Milestones", "");
  for (const m of s.milestones) L.push(`### ${m.id}. ${m.title}`, "", m.description, "", `**Finished when:** ${m.finished_when}`, "");
  L.push("## Getting started", "");
  for (const st of s.getting_started) { L.push(`${st.step}. ${st.text}`); if (st.code) L.push("", "```", st.code, "```"); L.push(""); }
  L.push(`**Stretch:** ${s.stretch}`, "", "## Done when", "", ...s.done_when.map(d => `- **${d.id}.** ${d.text}${d.needs_real_run ? " _(needs a real run)_" : ""}  \n  _Evidence:_ ${d.evidence}`), "",
    "## Pitfalls and misconceptions", "", ...s.pitfalls.map(x => `- **${x.pitfall}.** ${x.symptom_in_code ? "Symptom in code: " + x.symptom_in_code : "Symptom at runtime: " + x.symptom_at_runtime}`), "",
    "## Check your understanding", "", ...s.questions.map((q, i) => `${i + 1}. ${q}`), "", "## Reading", "");
  for (const grp of ["Start here", "Go deeper", "Tools and docs"]) {
    const r = s.reading.filter(x => x.group === grp); if (!r.length) continue;
    L.push(`### ${grp}`, "", ...r.map(x => `- [${x.title}](${x.url}): ${x.note} _Covers: ${x.covers.join(", ")}_`), "");
  }
  if (s.agent_limits) L.push("## Agent limits: review only, don't attack", "", ...s.agent_limits.map(x => `- ${x}`), "");
  if (s.learning_path) L.push(`Learning path: ${s.learning_path.name} (previous: ${s.learning_path.previous || "none"}, next: ${s.learning_path.next || "none"}).`, "");
  L.push("Repo conventions: see conventions.md.", "");
  return L.join("\n");
}
