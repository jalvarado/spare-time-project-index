# Spare-time project index

Thirty hands-on projects for keeping current in AI, data engineering and software architecture. Most run on a laptop with Docker, and none needs more than about $40 a month of cloud.

Each project has a guide with goals and rubrics, milestones with "finished when" checks, a getting-started walkthrough, tagged reading, pitfalls and questions. A separate page sets out the repo conventions and evidence rules every project follows.

The site is plain static HTML and JavaScript with no build step, served by GitHub Pages.

## Files

| Path | What it holds |
|---|---|
| `index.html` | The page: project list, guide view, conventions page, styles and rendering code |
| `guides-*.js` | Guide content per area: why, goals, milestones, getting started, reading, done-when |
| `evals-*.js` | Evaluation data per project: evidence and rubric per goal, finish checks, link tags, pitfalls, questions, run flags |
| `conventions.js` | Shared repo conventions, results and run-log rules, rating rules and the red-team limit |
| `scaffold.js` | Starter files for a project repo, used by the download button and `tools/new-project.js` |
| `specs/` | Machine-readable copy of every project spec (`<id>.json`, `<id>.md`), plus `index.json` and the conventions |
| `tools/build-specs.js` | Regenerates `specs/` from the page data |
| `tools/validate.js` | Checks that cards, learning paths, guides and evaluation data line up (counts, rubrics, run flags, link tags) |
| `tools/new-project.js` | Starts a project repo with the shared folder structure and its spec |
| `tools/page-data.js` | Loads the page data for the scripts and tests |
| `tools/new-project.test.js` | Tests for `new-project.js` |
| `tools/pages.spec.js` | Browser test: opens the home page, conventions page and every guide |
| `tools/serve.js` | Small local server the browser test uses |
| `.github/workflows/checks.yml` | Runs all the checks on pull requests |

## Start a project

On the site, open a project's guide and choose **Download starter files**. The page builds the zip in the browser, so visitors need nothing installed. From a clone of this repo, this makes the same files:

```bash
node tools/new-project.js rag ../rag-project
```

This sets up the folder structure from the conventions page, fills in the project's details and copies in its spec. It needs only Node, never overwrites a file, and lists every project id when run without arguments. It adds no application code: follow the guide's getting-started steps inside the new folder.

## Editing

1. Edit the content in `guides-*.js`, `evals-*.js` or `conventions.js`. The project list itself (titles, tags, costs, learning paths) is in `index.html`.
2. Check the data and regenerate the specs so they match:

   ```bash
   node tools/validate.js
   node tools/build-specs.js
   ```

3. Commit the content changes and the regenerated `specs/` together.

## Checks

Every pull request into `main` or `release` runs these checks, and so does every push to `main`:

- **Data**: `tools/validate.js` finds no problems.
- **Specs**: `specs/` matches what `tools/build-specs.js` generates.
- **Scaffold**: `tools/new-project.js` works for every project and matches the written conventions.
- **Pages**: every page opens in a browser with no errors, shows its content and fits a phone screen.

To run the browser test locally (needs Node):

```bash
npm ci
npx playwright install chromium
npm test
```

## Publishing

The site is served by GitHub Pages from the `release` branch, at https://jalvarado.github.io/spare-time-project-index/.

- `main` is where changes go. Pushing to `main` does not change the live site.
- `release` is what the site serves. Update it only from `main`, never by committing to it directly.

To publish:

1. Make sure `main` has the changes you want live, with `specs/` regenerated (see Editing).
2. Open a pull request from `main` into `release` and merge it. Or, from a local clone:

   ```bash
   git fetch origin
   git push origin origin/main:release
   ```

   This fast-forwards `release` to `main`. If it's refused as non-fast-forward, someone committed to `release` directly: merge those changes back into `main` first.
3. Wait a minute or two. The repository's **Actions** tab shows a **pages build and deployment** run; when it finishes, the site is updated.
4. Open the site, then a project guide and the conventions page, to check they load.

To roll back, point `release` at an earlier commit with a pull request that reverts the change, then let Pages redeploy.

Pages settings live under **Settings → Pages**: source **Deploy from a branch**, branch **release**, folder **/ (root)**. The `.nojekyll` file tells Pages to serve the files exactly as they are.

## Preview locally

The spec buttons fetch files, so serve the folder rather than opening `index.html` directly:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.
