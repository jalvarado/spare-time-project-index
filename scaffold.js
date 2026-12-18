// The starter files for a project repo, and a small zip writer for the download button.
// Used by index.html (as window.SCAFFOLD) and by tools/new-project.js.
(() => {
const starterFiles = ({ spec, conv, specMd, convMd, specJson, convJson }) => {
const now = new Date(), two = n => String(n).padStart(2, "0");
const today = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
const first = spec.milestones[0];

// Hints are HTML comments, so an unfinished section never reads as evidence.
const files = {
  "project.yaml": `id: ${spec.id}
title: ${JSON.stringify(spec.title)}
spec_version: "${spec.spec_version}"
started: ${today}
current_milestone: ${first.id}
status: active
`,
  "README.md": `# ${spec.title}

## Overview

<!-- What this does and why you built it. -->

## Architecture

<!-- A diagram or C4 view. -->

## How to run

<!-- Commands to set up and run it, and what each project folder is for. -->

## Results

<!-- Numbers, each linked to the file in results/ it came from. -->

## What I'd change

<!-- What you'd do differently next time. -->
`,
  "PROGRESS.md": `# Progress

Newest entry first. Add a Stuck section to an entry when you're blocked.

## ${today}: ${first.id} ${first.title}

- **What changed:** set up the repo structure. No project work yet.
- **Evidence added:** none
- **Next:** finish ${first.id}. Finished when: ${first.finished_when}
`,
  "docs/stack.md": `# Stack

| Tool | Version | Used for | Alternatives considered | Why this one |
|---|---|---|---|---|
`,
  "docs/templates/adr.md": `# NNNN. Title

- **Status:** proposed | accepted | superseded by NNNN
- **Date:** YYYY-MM-DD

## Context

## Decision

## Consequences
`,
  "docs/templates/run-log.md": conv.runlog_template + "\n",
  "docs/templates/result.meta.json": conv.meta_example + "\n",
  "results/README.md": `# Results

One row per file. Only output from real runs goes in this folder.

| Path | What it shows | Command | Rubric ids | Run by | Status |
|---|---|---|---|---|---|
`,
  ".env.example": "# Every environment variable the project reads, with a dummy value. Never commit the real .env.\n",
  ".gitignore": `# Large, downloaded or private data. Only the manifest is committed.
/data/*
!/data/MANIFEST.md

# Secrets
.env
.env.*
!.env.example

# Tools
.DS_Store
.venv/
__pycache__/
*.pyc
node_modules/
`
};
Object.assign(files, {
  [`docs/spec/${spec.id}.json`]: specJson, [`docs/spec/${spec.id}.md`]: specMd,
  "docs/spec/conventions.json": convJson, "docs/spec/conventions.md": convMd
});
return files;
};

const crcTable = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc32 = bytes => { let c = 0xffffffff; for (const b of bytes) c = crcTable[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };

// Returns the parts of an uncompressed zip with every file inside one folder.
const zip = (files, folder) => {
  const enc = new TextEncoder(), now = new Date(), parts = [], central = [];
  const time = now.getHours() << 11 | now.getMinutes() << 5 | now.getSeconds() >> 1;
  const date = now.getFullYear() - 1980 << 9 | now.getMonth() + 1 << 5 | now.getDate();
  // Each field is [value, size in bytes], little-endian.
  const pack = fields => { const out = []; for (const [v, n] of fields) for (let i = 0; i < n; i++) out.push(v >>> 8 * i & 255); return new Uint8Array(out); };
  let offset = 0, dirSize = 0;
  for (const [path, text] of Object.entries(files)) {
    const name = enc.encode(`${folder}/${path}`), data = enc.encode(text);
    // Version 2.0, UTF-8 names, stored, time, date, checksum, sizes, name length, no extra field.
    const common = [[20, 2], [0x800, 2], [0, 2], [time, 2], [date, 2], [crc32(data), 4], [data.length, 4], [data.length, 4], [name.length, 2], [0, 2]];
    const local = pack([[0x04034b50, 4], ...common]);
    // Made on Unix, so the permissions (0644) are kept.
    const entry = pack([[0x02014b50, 4], [3 << 8 | 20, 2], ...common, [0, 2], [0, 2], [0, 2], [0o100644 * 65536, 4], [offset, 4]]);
    parts.push(local, name, data);
    central.push(entry, name);
    offset += local.length + name.length + data.length;
    dirSize += entry.length + name.length;
  }
  const count = Object.keys(files).length;
  return [...parts, ...central, pack([[0x06054b50, 4], [0, 2], [0, 2], [count, 2], [count, 2], [dirSize, 4], [offset, 4], [0, 2]])];
};

const api = { starterFiles, zip };
if (typeof module !== "undefined") module.exports = api; else window.SCAFFOLD = api;
})();
