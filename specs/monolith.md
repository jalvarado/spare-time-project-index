# Modular monolith, then extract a service

- **id:** `monolith` · **spec:** 1.2
- **Area:** Software architecture · **Level:** Intermediate · **Time:** 3 weekends · **Cost:** $0
- **Technologies:** Spring Modulith / import-linter, ArchUnit, C4 / Structurizr, ADRs

Build an app as a well-bounded modular monolith, enforce its boundaries in tests, then pull one module out and record the trade-offs.

## Why

Most systems should start as a monolith, but a well-structured one. Building module boundaries and enforcing them in tests, then extracting one service, teaches where boundaries belong and what extraction really costs.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. An app with 3–5 modules (for example catalog, ordering, billing, notifications) with explicit public interfaces

- **Evidence:** Module folders with explicit public interfaces; docs/adr/0001 on module boundaries
- **Partial:** Folders without defined interfaces
- **Met:** 3–5 modules, each with a documented public interface
- **Exceeded:** Modules communicate through in-process events where appropriate

### G2. Architecture tests that fail the build when a module reaches into another's internals (needs a real run)

- **Evidence:** import-linter or ArchUnit config; CI job in .github/workflows/; results/runs/ log of a run failing on a planted forbidden import
- **Partial:** Rules exist but don't run in CI
- **Met:** Architecture tests run in CI and have failed once on purpose
- **Exceeded:** Layer rules as well as module independence

### G3. C4 diagrams kept as code, and ADRs for key decisions

- **Evidence:** workspace.dsl (or equivalent) in the repo; docs/adr/ with 3+ records
- **Partial:** Diagrams drawn by hand
- **Met:** C4 diagrams generated from code and at least 3 ADRs
- **Exceeded:** Diagrams checked or regenerated in CI

### G4. One module extracted into a service using the strangler fig approach, with before and after measurements (needs a real run)

- **Evidence:** Extracted service; results/extract/DATE-before-after.csv with latency, error rate and deploy time
- **Partial:** Extraction without measurements
- **Met:** Before and after measurements committed with the trade-offs explained
- **Exceeded:** Extraction reversed or adjusted based on the numbers

## Learning goals

- Bounded contexts and module boundaries
- Fitness functions that enforce architecture
- Documenting decisions with ADRs and C4

## Milestones

### M1. Model the domain

Event-storm on paper; pick bounded contexts; write ADR-0001.

**Finished when:** docs/adr/0001 names the bounded contexts and their public interfaces.

### M2. Build modular

One deployable; modules talk only through public interfaces or in-process events.

**Finished when:** Each module exposes a public interface (api.py or similar), and the app's tests pass.

### M3. Enforce

ArchUnit or Spring Modulith (JVM) or import-linter (Python) in CI.

**Finished when:** The import-linter (or ArchUnit) job in .github/workflows/ runs, and results/runs/ holds a log of it failing on a planted import.

### M4. Document

C4 context and container diagrams in Structurizr DSL, versioned with the code.

**Finished when:** workspace.dsl and the generated diagrams are committed, with the render command in README.

### M5. Extract

Move notifications to a service behind the same interface; measure latency and failure modes.

**Finished when:** The extracted notifications service runs, and results/extract/DATE-before-after.csv is committed.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js monolith ../monolith-project
cd ../monolith-project && git init
```

1. Pick a stack. For Python, install import-linter; for Java, add Spring Modulith.

```
uv add --dev import-linter
```

2. Declare independence between modules in .importlinter.

```
[importlinter]
root_package = shop

[importlinter:contract:modules]
name = Modules are independent
type = independence
modules =
    shop.catalog
    shop.ordering
    shop.billing
```

3. Run it locally and in CI.

```
uv run lint-imports
```

4. Draw the architecture as code with Structurizr Lite (write workspace.dsl in the current folder).

```
docker run -it --rm -p 8080:8080 -v "$PWD":/usr/local/structurizr structurizr/lite
```

**Stretch:** Measure latency and failure modes before and after extraction.

## Done when

- **D1.** A forbidden import fails CI _(needs a real run)_  
  _Evidence:_ results/runs/ log of a failed CI run on a planted forbidden import, linked in PROGRESS.md
- **D2.** Diagrams are generated from code in the repo  
  _Evidence:_ workspace.dsl and generated images or a How to run command
- **D3.** You can say, with numbers, what extraction cost and what it bought _(needs a real run)_  
  _Evidence:_ results/extract/ measurements and README analysis

## Pitfalls and misconceptions

- **Shared models across modules.** Symptom in code: One models.py imported by every module
- **Rules that never fail.** Symptom in code: Linter config with ignore_imports covering the real violations
- **Extracting for its own sake.** Symptom in code: Extraction done with no measurement or ADR
- **Diagrams drifting from code.** Symptom in code: PNG diagrams committed with no source DSL

## Check your understanding

1. How do you decide where one bounded context ends and another begins?
2. What is a fitness function, and what makes a good one?
3. What did the extraction cost, and when would it be worth it?
4. Why record decisions in ADRs instead of in a wiki page?

## Reading

### Start here

- [Bounded context (Martin Fowler)](https://martinfowler.com/bliki/BoundedContext.html): How to draw module boundaries. _Covers: M1, boundaries_
- [EventStorming](https://www.eventstorming.com): The domain-modelling workshop in milestone 1. _Covers: M1, domain discovery_
- [MonolithFirst (Martin Fowler)](https://martinfowler.com/bliki/MonolithFirst.html): Why to start with a monolith. _Covers: M1, M2, why monolith first_
- [Deconstructing the monolith (Shopify Engineering)](https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity): A modular monolith at scale. _Covers: M2, M3, modular monolith_
- [The C4 model](https://c4model.com): Diagrams at four levels of zoom. _Covers: M4, diagrams_

### Go deeper

- [Building Evolutionary Architectures, 2nd ed.](https://www.oreilly.com/library/view/building-evolutionary-architectures/9781492097532/): Fitness functions. _Covers: M3, fitness functions_
- [Strangler fig application (Martin Fowler)](https://martinfowler.com/bliki/StranglerFigApplication.html): Incremental extraction. _Covers: M5, extraction_
- [Architecture decision records](https://adr.github.io): Templates and tools. _Covers: M1, M4, decision records_

### Tools and docs

- [import-linter](https://import-linter.readthedocs.io): Python module contracts. _Covers: M3, Python rules_
- [ArchUnit](https://www.archunit.org): Java architecture tests. _Covers: M3, Java rules_
- [Spring Modulith](https://spring.io/projects/spring-modulith): Modules in Spring Boot. _Covers: M2, M3, Spring modules_
- [Structurizr](https://docs.structurizr.com): C4 diagrams as code. _Covers: M4, diagrams as code_

Learning path: Architect's track (previous: none, next: contracts).

Repo conventions: see conventions.md.
