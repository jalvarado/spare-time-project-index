# Local-first app with sync

- **id:** `local` · **spec:** 1.2
- **Area:** Software architecture · **Level:** Intermediate · **Time:** 2–3 weekends · **Cost:** $0
- **Technologies:** Automerge, Yjs, ElectricSQL / PowerSync, SQLite, CRDTs

A notes or task app that works offline on every device and merges edits without conflicts when it reconnects.

## Why

Local-first apps work offline and sync without conflicts, and CRDTs are behind collaborative tools like Figma-style editors. Building one teaches a different way of thinking about state, consistency and servers.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. A notes or task app that works fully offline in the browser (needs a real run)

- **Evidence:** App code with IndexedDB storage; results/runs/DATE-offline.md with steps and outcome
- **Partial:** Works offline after a fresh load only sometimes
- **Met:** Loads and edits offline reliably
- **Exceeded:** Installable as a PWA with a service worker

### G2. Real-time sync between two devices through a sync server, with conflict-free merges (needs a real run)

- **Evidence:** Sync setup; results/runs/DATE-merge.md with concurrent offline edits in two browsers
- **Partial:** Sync works online only
- **Met:** Concurrent offline edits merge without loss
- **Exceeded:** Automated merge tests with two in-memory peers

### G3. Edit history and undo built on the CRDT document

- **Evidence:** History view code; a test in tests/ restoring a previous version
- **Partial:** History visible, no restore
- **Met:** History browsing and restore work
- **Exceeded:** Branching or named versions

### G4. A comparison of a document CRDT (Automerge or Yjs) with Postgres-backed sync (ElectricSQL or PowerSync)

- **Evidence:** docs/adr/ or docs/compare.md with the second implementation and findings
- **Partial:** Notes only
- **Met:** Both approaches built for the core feature and compared
- **Exceeded:** Comparison includes conflict cases and storage size

## Learning goals

- CRDTs and conflict resolution
- Sync protocols and partial replication
- Offline-first UX trade-offs

## Milestones

### M1. Read first

The Ink & Switch essay; play with concurrent edits in two browser tabs.

**Finished when:** PROGRESS.md has notes on the essay and the two-tab experiment.

### M2. Single device

React app storing an Automerge document in IndexedDB.

**Finished when:** The app reloads with its data intact from IndexedDB, shown in a test or results/runs/DATE-persist.md.

### M3. Sync

Connect to a sync server; edit offline in two tabs, reconnect, inspect the merge.

**Finished when:** results/runs/DATE-merge.md (or an automated two-peer test) shows offline edits in two tabs merging.

### M4. History

Show the change history and restore old versions.

**Finished when:** tests/ include restoring a previous version from history.

### M5. Compare

Rebuild the core with ElectricSQL or PowerSync over Postgres; write up the trade-offs.

**Finished when:** docs/compare.md compares the Automerge and Postgres-backed versions, with the second implementation in the repo.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js local ../local-project
cd ../local-project && git init
```

1. Create a React app and add Automerge Repo. Pin the 2.5 line: npm's latest tag currently points at an alpha.

```
npm create vite@latest notes -- --template react-ts
cd notes
npm install @automerge/automerge @automerge/automerge-repo@^2.5 @automerge/automerge-repo-react-hooks@^2.5 \
  @automerge/automerge-repo-storage-indexeddb@^2.5 @automerge/automerge-repo-network-websocket@^2.5
```

2. Follow the Automerge tutorial to create a Repo with IndexedDB storage and a WebSocket adapter. For development you can sync through Automerge's public server at wss://sync.automerge.org, then run your own later.

3. Open the app in two browsers, go offline in one (DevTools → Network → Offline), edit both, reconnect.

**Stretch:** Add end-to-end encryption so the sync server can't read the data.

## Done when

- **D1.** The app opens and works with the network off _(needs a real run)_  
  _Evidence:_ results/runs/ offline record
- **D2.** Concurrent offline edits merge without losing either  
  _Evidence:_ results/runs/ merge record or automated test
- **D3.** You can explain when you would pick a CRDT over server-authoritative sync  
  _Evidence:_ README section answering when to pick a CRDT

## Pitfalls and misconceptions

- **Pre-release packages by accident.** Symptom in code: package.json lists alpha versions of automerge-repo
- **Last-write-wins hidden in app state.** Symptom in code: Copying the CRDT into plain React state and writing it back wholesale
- **Never testing offline.** Symptom in code: No record of editing with the network off
- **Unbounded history.** Symptom in code: Document size grows without compaction or snapshots

## Check your understanding

1. What makes a data type conflict-free?
2. What does local-first give users that a cloud app doesn't?
3. When is server-authoritative sync the better choice?
4. How do CRDTs handle deletes?

## Reading

### Start here

- [Local-first software (Ink & Switch)](https://www.inkandswitch.com/local-first/): The essay that defined the idea. _Covers: M1, principles_
- [CRDT resources](https://crdt.tech): Papers, talks and implementations. _Covers: M1, M3, CRDT theory_

### Go deeper

- [CRDTs: the hard parts (Martin Kleppmann)](https://martin.kleppmann.com/2020/07/06/crdt-hard-parts-hydra.html): Talk on the edge cases of real CRDTs. _Covers: M3, edge cases_
- [Local-First Web](https://lofi.so): Community list of tools and talks. _Covers: M5, tool landscape_

### Tools and docs

- [Automerge](https://automerge.org): Docs and tutorial. _Covers: M2, M3, M4, Automerge_
- [Yjs](https://docs.yjs.dev): Alternative CRDT library. _Covers: M5, alternative CRDT_
- [ElectricSQL](https://electric.ax/docs/sync): Postgres sync engine. _Covers: M5, Postgres sync_
- [PowerSync](https://docs.powersync.com): Postgres to SQLite sync. _Covers: M5, Postgres sync_

Repo conventions: see conventions.md.
