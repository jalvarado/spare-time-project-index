// Tests for new-project.js. Run: node --test tools/new-project.test.js
const test = require("node:test"), assert = require("node:assert");
const fs = require("fs"), os = require("os"), path = require("path");
const { spawnSync } = require("child_process");
const { root, P, G, CONV } = require("./page-data");

const run = (...args) => spawnSync(process.execPath, [path.join(__dirname, "new-project.js"), ...args], { encoding: "utf8" });
const temp = t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "new-project-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
};
const layout = name => CONV.layout.find(([p]) => p === name)[1];

test("sets up every project in the index", t => {
  const dir = temp(t);
  for (const p of P) {
    const out = path.join(dir, p.id), r = run(p.id, out);
    assert.strictEqual(r.status, 0, r.stderr);
    const read = f => fs.readFileSync(path.join(out, f), "utf8");
    assert.match(read("project.yaml"), new RegExp(`^id: ${p.id}$`, "m"));
    assert.ok(read("README.md").startsWith(`# ${p.t}\n`));
    assert.ok(read("PROGRESS.md").includes(G[p.id].phases[0][0]));
    for (const f of [p.id + ".json", p.id + ".md", "conventions.json", "conventions.md"])
      assert.strictEqual(read("docs/spec/" + f), fs.readFileSync(path.join(root, "specs", f), "utf8"));
    JSON.parse(read("docs/templates/result.meta.json"));
    for (const f of fs.readdirSync(out, { recursive: true })) {
      if (f.startsWith(path.join("docs", "spec")) || fs.statSync(path.join(out, f)).isDirectory()) continue;
      assert.doesNotMatch(read(f), /\bundefined\b|\[object Object\]/, `${p.id}: ${f}`);
    }
  }
});

test("matches the written conventions", t => {
  const out = path.join(temp(t), "rag");
  run("rag", out);
  const read = f => fs.readFileSync(path.join(out, f), "utf8");
  const sections = /Sections, in order: (.*)\.$/.exec(layout("README.md"))[1].replace(/ \([^)]*\)/g, "").split(", ");
  assert.deepStrictEqual([...read("README.md").matchAll(/^## (.*)$/gm)].map(m => m[1]), sections);
  const fields = /Fields: (.*)\.$/.exec(layout("project.yaml"))[1].replace(/ \([^)]*\)/g, "").split(", ");
  assert.deepStrictEqual([...read("project.yaml").matchAll(/^(\w+):/gm)].map(m => m[1]), fields);
  // Every file it makes is at a path the layout describes.
  const known = CONV.layout.map(([p]) => p);
  for (const f of fs.readdirSync(out, { recursive: true })) {
    if (fs.statSync(path.join(out, f)).isDirectory() || f === ".gitignore") continue;
    const name = f.split(path.sep).join("/");
    assert.ok(known.some(k => k === name || (k.endsWith("/") && name.startsWith(k))), `${name} isn't in the layout`);
  }
});

test(".gitignore keeps data and secrets out, and the manifest in", t => {
  const out = path.join(temp(t), "rag");
  run("rag", out);
  assert.strictEqual(spawnSync("git", ["init", "-q", out]).status, 0);
  const ignored = f => spawnSync("git", ["-C", out, "check-ignore", "-q", "--no-index", f]).status === 0;
  for (const f of ["data/big.parquet", "data/raw/x.csv", ".env", ".env.local"]) assert.ok(ignored(f), f);
  for (const f of ["data/MANIFEST.md", ".env.example", "results/a/data/x.csv", "README.md"]) assert.ok(!ignored(f), f);
});

test("never overwrites: a clash writes nothing", t => {
  const dir = temp(t);
  fs.writeFileSync(path.join(dir, "README.md"), "mine");
  const r = run("rag", dir);
  assert.strictEqual(r.status, 1);
  assert.match(r.stderr, /README\.md/);
  assert.deepStrictEqual(fs.readdirSync(dir), ["README.md"]);
  assert.strictEqual(fs.readFileSync(path.join(dir, "README.md"), "utf8"), "mine");
});

test("refuses bad arguments", t => {
  const dir = temp(t);
  assert.match(run("nope", path.join(dir, "x")).stderr, /No project called/);
  assert.match(run("rag").stderr, /Give one folder/);
  for (const inside of [root, path.join(root, "rag"), path.join(root, "..rag")]) {
    assert.match(run("rag", inside).stderr, /inside the index repo/, inside);
  }
  assert.ok(!fs.existsSync(path.join(root, "rag")));
  const list = run();
  assert.strictEqual(list.status, 0);
  for (const p of P) assert.ok(list.stdout.includes(p.id));
});
