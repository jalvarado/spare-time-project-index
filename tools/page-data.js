// Loads the data the page uses: guides, evaluations and conventions from their files,
// and the project list, areas and learning paths from index.html.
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
module.exports = { root, AREAS, P, PATHS, G, E, CONV };
