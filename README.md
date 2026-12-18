# Spare-time project index

Twenty-nine hands-on projects for keeping current in AI, data engineering and software architecture. Most run on a laptop with Docker, and none needs more than about $40 a month of cloud.

Each project has a guide with goals and rubrics, milestones with "finished when" checks, a getting-started walkthrough, tagged reading, pitfalls and questions. A separate page sets out the repo conventions and evidence rules every project follows.

The site is plain static HTML and JavaScript with no build step, served by GitHub Pages.

## Files

| Path | What it holds |
|---|---|
| `index.html` | The page: project list, guide view, conventions page, styles and rendering code |
| `guides-*.js` | Guide content per area: why, goals, milestones, getting started, reading, done-when |
| `evals-*.js` | Evaluation data per project: evidence and rubric per goal, finish checks, link tags, pitfalls, questions, run flags |
| `conventions.js` | Shared repo conventions, results and run-log rules, rating rules and the red-team limit |
| `specs/` | Machine-readable copy of every project spec (`<id>.json`, `<id>.md`), plus `index.json` and the conventions |
| `tools/build-specs.js` | Regenerates `specs/` from the page data |

## Editing

1. Edit the content in `guides-*.js`, `evals-*.js` or `conventions.js`. The project list itself (titles, tags, costs, learning paths) is in `index.html`.
2. Regenerate the specs so they match:

   ```bash
   node tools/build-specs.js
   ```

3. Commit the content changes and the regenerated `specs/` together.

## Preview locally

The spec buttons fetch files, so serve the folder rather than opening `index.html` directly:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.
