// Checks that project cards, learning paths, guides and evaluation data line up. Run: node tools/validate.js
// Exits with code 1 and lists problems if anything is out of step.
const { AREAS, P, PATHS, G, E } = require("./page-data");
const bad = [];
const ids = P.map(p => p.id);
ids.forEach((id, i) => { if (ids.indexOf(id) !== i) bad.push(`${id}: more than one card in index.html`); });
P.forEach(p => {
  if (!G[p.id]) bad.push(`${p.id}: card in index.html but no guide`);
  if (!AREAS[p.a]) bad.push(`${p.id}: card uses unknown area "${p.a}"`);
});
Object.keys(E).forEach(id => { if (!G[id]) bad.push(`${id}: evaluation data but no guide`); });
PATHS.forEach(x => x.s.forEach(id => { if (!ids.includes(id)) bad.push(`learning path "${x.t}": no project called "${id}"`); }));
for (const id in G) {
  const g = G[id], e = E[id];
  if (!ids.includes(id)) bad.push(`${id}: guide but no card in index.html`);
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
