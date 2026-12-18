// Checks that guide and evaluation data line up. Run: node tools/validate.js
// Exits with code 1 and lists problems if anything is out of step.
const path = require("path");
const root = path.join(__dirname, "..");
global.window = {};
for (const f of ["guides-ai", "guides-ml", "guides-data", "guides-arch", "guides-gaps", "conventions", "evals-ai", "evals-ml", "evals-data", "evals-arch"])
  require(path.join(root, f + ".js"));
const { G, E } = window;
const bad = [];
for (const id in G) {
  const g = G[id], e = E[id];
  if (!e) { bad.push(`${id}: no evaluation data`); continue; }
  if (e.g.length !== g.goals.length) bad.push(`${id}: ${g.goals.length} goals but ${e.g.length} rubric rows`);
  if (e.d.length !== g.done.length) bad.push(`${id}: ${g.done.length} done-when items but ${e.d.length} evidence lines`);
  if (e.m.length !== g.phases.length) bad.push(`${id}: ${g.phases.length} milestones but ${e.m.length} finish checks`);
  e.g.forEach((r, i) => { if (r.length !== 4 || r.some(x => !x)) bad.push(`${id}: rubric G${i + 1} needs evidence, partial, met and exceeded`); });
  (e.r || []).forEach(x => {
    const m = /^([GD])(\d+)$/.exec(x);
    if (!m || (m[1] === "G" ? g.goals : g.done).length < +m[2]) bad.push(`${id}: run flag ${x} points at nothing`);
  });
  const urls = Object.values(g.read).flat().map(x => x[1]);
  if (new Set(urls).size !== urls.length) bad.push(`${id}: duplicate reading links`);
  urls.forEach(u => { if (!e.t[u]) bad.push(`${id}: untagged link ${u}`); });
  Object.keys(e.t).forEach(u => { if (!urls.includes(u)) bad.push(`${id}: tag for a link not in the reading list ${u}`); });
  Object.values(e.t).flat().forEach(t => { const m = /^M(\d+)$/.exec(t); if (m && +m[1] > g.phases.length) bad.push(`${id}: tag ${t} beyond the last milestone`); });
  if (e.p.length < 4 || e.p.length > 6) bad.push(`${id}: ${e.p.length} pitfalls (expected 4–6)`);
  if (e.q.length < 3 || e.q.length > 5) bad.push(`${id}: ${e.q.length} questions (expected 3–5)`);
}
console.log(`${Object.keys(G).length} guides checked, ${bad.length} problems`);
bad.forEach(b => console.log("- " + b));
process.exit(bad.length ? 1 : 0);
