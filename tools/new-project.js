// Starts a project repo with the shared folder structure and the project's own spec.
// The site's "Download starter files" button makes the same files; both use scaffold.js.
// Run: node tools/new-project.js <id> <folder>     List the ids: node tools/new-project.js
const fs = require("fs"), path = require("path");
const { starterFiles } = require("../scaffold");
const root = path.join(__dirname, "..");
const read = f => fs.readFileSync(path.join(root, "specs", f), "utf8");
const fail = msg => { console.error(msg); process.exit(1); };

const { projects } = JSON.parse(read("index.json"));
const [id, folder, ...extra] = process.argv.slice(2);
if (!id) {
  console.log("Usage: node tools/new-project.js <id> <folder>\n\nProjects:");
  projects.forEach(p => console.log(`  ${p.id.padEnd(10)} ${p.title}`));
  process.exit(0);
}
if (!projects.some(p => p.id === id)) fail(`No project called "${id}". Run without arguments to list them.`);
if (!folder || extra.length) fail(`Give one folder for the new repo, for example: node tools/new-project.js ${id} ../${id}-project`);
const target = path.resolve(folder);
const fromRoot = path.relative(root, target);
if (!fromRoot || (fromRoot.split(path.sep)[0] !== ".." && !path.isAbsolute(fromRoot)))
  fail(`${target} is inside the index repo. Choose a folder outside it, for example ../${id}-project`);

const spec = JSON.parse(read(id + ".json")), conv = JSON.parse(read("conventions.json"));
const files = starterFiles({ spec, conv, specMd: read(id + ".md"), convMd: read("conventions.md"), specJson: read(id + ".json"), convJson: read("conventions.json") });

if (fs.existsSync(target) && !fs.statSync(target).isDirectory()) fail(`${target} is a file, not a folder.`);
const clash = Object.keys(files).filter(f => fs.existsSync(path.join(target, f)));
if (clash.length) fail(`Nothing was written. These files already exist in ${target}:\n${clash.map(f => "  " + f).join("\n")}`);

for (const [f, text] of Object.entries(files)) {
  const file = path.join(target, f);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text, { flag: "wx" });
}
console.log(`Set up "${spec.title}" in ${target}\n`);
Object.keys(files).forEach(f => console.log("  " + f));
console.log(`\nNext: cd into it, run git init, then follow "Getting started" in docs/spec/${id}.md.`);
