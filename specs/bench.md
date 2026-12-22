# Engine shoot-out: DuckDB vs Polars vs Spark

- **id:** `bench` · **spec:** 1.2
- **Area:** Data engineering · **Level:** Starter · **Time:** 1–2 weekends · **Cost:** $0 (disk space)
- **Technologies:** DuckDB, Polars, Apache Spark, DataFusion, TPC-H

Generate TPC-H at several scale factors and measure where single-node engines stop and distributed ones start to pay off.

## Why

Single-node engines now handle data that used to need a cluster. Benchmarking them yourself teaches how vectorized, columnar execution works, and gives you evidence for the 'do we need Spark?' conversation.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. Generate TPC-H at scale factors 1, 10 and 30 as Parquet (needs a real run)

- **Evidence:** scripts/gen_tpch.sh; results/bench/DATE-datasets.json with sizes and row counts
- **Partial:** One scale factor
- **Met:** Scale factors 1, 10 and 30 generated
- **Exceeded:** Also 100, or a skewed variant

### G2. Run the 22 queries on DuckDB, Polars, DataFusion and Spark (local mode) (needs a real run)

- **Evidence:** Per-engine query runners; results/bench/DATE-SF-times.csv
- **Partial:** Some engines or queries missing
- **Met:** All 22 queries on all four engines, each the median of 3 warm runs after one warm-up, with failures recorded
- **Exceeded:** 5+ runs per query with variance reported, and cold-cache runs measured separately

### G3. Measure time, peak memory and behaviour when data exceeds RAM (needs a real run)

- **Evidence:** Peak memory captured; results/bench/DATE-memory.csv; notes on spills or out-of-memory errors
- **Partial:** Time only
- **Met:** Time and peak memory for every run, out-of-memory points identified
- **Exceeded:** Memory limits varied deliberately

### G4. Explain the differences by reading query plans (needs a real run)

- **Evidence:** plans/ with EXPLAIN output for the slowest queries; analysis in README
- **Partial:** Plans saved without analysis
- **Met:** Differences on the slowest queries explained from plans
- **Exceeded:** A change (setting or rewrite) proved from the plan

## Learning goals

- Columnar, vectorized execution
- Memory limits, spilling and out-of-core work
- Reading query plans

## Milestones

### M1. Generate data

DuckDB's tpch extension, exported to Parquet.

**Finished when:** results/bench/DATE-datasets.json lists Parquet sizes and row counts for each scale factor, matching TPC-H's expected counts (lineitem is about 6 million rows per scale factor).

### M2. Harness

One script per engine; hyperfine or a Python timer; record peak RSS.

**Finished when:** Each engine's runner writes a row with time and peak RSS for query 1 to results/bench/.

### M3. Run

SF1 and SF10 everywhere; SF30 where it fits.

**Finished when:** results/bench/DATE-SF-times.csv covers 22 queries × 4 engines at SF1 and SF10, plus SF30 runs or their recorded failures.

### M4. Explain

Compare EXPLAIN output for the slowest queries.

**Finished when:** plans/ holds annotated EXPLAIN output for the 3 slowest queries on each engine.

### M5. Publish

A short write-up with charts.

**Finished when:** README Results has the charts, hardware, versions, thread counts and exact commands.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js bench ../bench-project
cd ../bench-project && git init
```

1. Generate TPC-H SF10 with DuckDB and export it as Parquet.

```
mkdir -p data && duckdb data/tpch.db -c "INSTALL tpch; LOAD tpch; CALL dbgen(sf = 10);
EXPORT DATABASE 'data/tpch_sf10' (FORMAT parquet);"
```

2. Install the engines. PySpark 4 needs a Java 17+ runtime installed (for example Eclipse Temurin).

```
uv init
uv add duckdb polars datafusion pyspark
```

3. Borrow query implementations from the Polars benchmark repo rather than writing 22 queries four times.

```
git clone https://github.com/pola-rs/polars-benchmark.git
```

4. Time each run with a fixed number of threads and warm-up runs, and note memory limits.

```
hyperfine --warmup 1 "uv run q1_duckdb.py" "uv run q1_polars.py"
```

**Stretch:** Write it up as a blog post with charts; these get a lot of attention.

## Done when

- **D1.** You know at what scale each engine runs out of memory on your machine _(needs a real run)_  
  _Evidence:_ results/bench/ memory file showing each engine's out-of-memory point
- **D2.** You can explain the slowest query's plan _(needs a real run)_  
  _Evidence:_ plans/ and the README explanation
- **D3.** The write-up has numbers someone else could reproduce  
  _Evidence:_ README with hardware, versions, thread counts and the exact commands

## Pitfalls and misconceptions

- **Timing data loading with the query.** Symptom in code: File reading and query both inside the timed block for some engines but not others
- **Unequal thread counts.** Symptom in code: Engines left at different default thread settings
- **Warm vs cold cache mixed.** Symptom in code: No warm-up runs, or warm-up for some engines only
- **Missing Java for Spark.** Symptom at runtime: PySpark failing with a Java gateway error

## Check your understanding

1. Why are columnar, vectorized engines fast on analytical queries?
2. What happens when a hash join's build side doesn't fit in memory?
3. What makes a benchmark fair and reproducible?
4. At what point would you actually need a distributed engine?

## Reading

### Start here

- [MonetDB/X100: hyper-pipelining query execution (CIDR 2005)](https://www.cidrdb.org/cidr2005/papers/P19.pdf): The paper behind vectorized engines. _Covers: M4, vectorized execution_
- [CMU 15-445 Database Systems (Andy Pavlo)](https://15445.courses.cs.cmu.edu): Free lectures on storage and execution. _Covers: M4, query execution_

### Go deeper

- [CMU 15-721 Advanced Database Systems](https://15721.courses.cs.cmu.edu): Modern analytical engines in depth. _Covers: M4, analytical engines_
- [ClickBench](https://benchmark.clickhouse.com): Public benchmark results to compare against. _Covers: M5, published benchmarks_

### Tools and docs

- [hyperfine](https://github.com/sharkdp/hyperfine): Command-line benchmarking. _Covers: M2, timing_
- [TPC-H](https://www.tpc.org/tpch/): Specification. _Covers: M1, benchmark definition_
- [DuckDB](https://duckdb.org/docs/): tpch extension and EXPLAIN ANALYZE. _Covers: M1, M2, DuckDB_
- [Polars](https://docs.pola.rs): Lazy API and streaming engine. _Covers: M2, Polars_
- [Apache DataFusion](https://datafusion.apache.org): Rust query engine. _Covers: M2, DataFusion_
- [Apache Spark](https://spark.apache.org/docs/latest/): Local mode configuration. _Covers: M2, Spark_

Learning path: Modern data platform (previous: none, next: lake).

Repo conventions: see conventions.md.
