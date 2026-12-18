# Postgres internals deep dive

- **id:** `pgdeep` · **spec:** 1.2
- **Area:** Data engineering · **Level:** Advanced · **Time:** 2–3 weekends · **Cost:** $0
- **Technologies:** Postgres 18, EXPLAIN ANALYZE, pg_stat_statements, pgbench, Logical replication

Load a realistic dataset and work through indexing, query plans, partitioning, vacuum and replication by breaking and fixing things.

## Why

Postgres sits under most applications and a growing share of AI and analytics work. Understanding the planner, indexes and MVCC is the most reusable database knowledge there is.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. Load a 10–50 million row dataset and find the slowest queries with pg_stat_statements (needs a real run)

- **Evidence:** scripts/load.sql; results/pg/DATE-top-queries.csv from pg_stat_statements
- **Partial:** Data loaded, slow queries not identified
- **Met:** 10M+ rows and the top queries listed by total time
- **Exceeded:** 50M rows and a realistic workload script

### G2. Fix them with the right index type (B-tree, partial, covering, BRIN, GIN) and prove it with EXPLAIN ANALYZE (needs a real run)

- **Evidence:** plans/before/ and plans/after/ EXPLAIN (ANALYZE, BUFFERS) output; index DDL
- **Partial:** Indexes added without before-and-after plans
- **Met:** Top 5 queries each at least 2× faster (or the reason one can't be is explained), with saved plans and the index type justified
- **Exceeded:** BRIN or GIN used where it beats B-tree, with evidence

### G3. Observe MVCC bloat and vacuum behaviour under an update-heavy workload (needs a real run)

- **Evidence:** results/pg/DATE-bloat.csv tracking dead tuples and table size over a pgbench run
- **Partial:** Observed but not recorded
- **Met:** Bloat growth and vacuum recovery recorded
- **Exceeded:** Autovacuum settings tuned and the effect shown

### G4. Partition a large table and set up a logical replica (needs a real run)

- **Evidence:** Partitioned table DDL; plans in plans/ showing pruning; replication config and results/pg/DATE-replica.md with the lag check
- **Partial:** Only one of the two
- **Met:** Partition pruning shown in plans and a working logical replica
- **Exceeded:** Partition maintenance automated

## Learning goals

- How indexes and the planner really work
- MVCC, vacuum and bloat
- Partitioning and read replicas

## Milestones

### M1. Set up

Postgres in Docker with pg_stat_statements; generate data with generate_series or load a public dump.

**Finished when:** results/pg/DATE-top-queries.csv lists the top queries by total time from pg_stat_statements over 10M+ rows.

### M2. Plans and indexes

Work query by query: read the plan, add an index, measure.

**Finished when:** plans/before/ and plans/after/ hold EXPLAIN (ANALYZE, BUFFERS) output for the top 5 queries.

### M3. MVCC

Run pgbench updates; watch dead tuples, table size and autovacuum.

**Finished when:** results/pg/DATE-bloat.csv tracks dead tuples and table size through a pgbench run and a vacuum.

### M4. Partitioning

Range-partition by month; check partition pruning in plans.

**Finished when:** plans/ shows partition pruning for a query filtered on the partition key.

### M5. Replication

A logical replica of one table, with a lag check. Comparing an analytics query on ClickHouse is a stretch.

**Finished when:** results/pg/DATE-replica.md shows the subscription in sync, with matching row counts and a lag reading.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js pgdeep ../pgdeep-project
cd ../pgdeep-project && git init
```

1. Start Postgres with statement tracking.

```
docker run -d --name pg -e POSTGRES_PASSWORD=pg -p 5432:5432 \
  postgres:18 -c shared_preload_libraries=pg_stat_statements
```

2. Create the extension and a large synthetic table.

```
CREATE EXTENSION pg_stat_statements;
CREATE TABLE events AS
SELECT g AS id,
       (random()*100000)::int AS user_id,
       now() - random() * interval '365 days' AS created_at,
       (array['view','click','buy'])[1 + floor(random()*3)::int] AS kind
FROM generate_series(1, 20000000) g;
ANALYZE events;
```

3. Read a plan before and after adding an index.

```
EXPLAIN (ANALYZE, BUFFERS)
SELECT count(*) FROM events WHERE user_id = 42 AND created_at > now() - interval '30 days';
CREATE INDEX ON events (user_id, created_at);
```

4. Paste plans into explain.dalibo.com to visualise them.

**Stretch:** Try the same workload on ClickHouse and explain why it differs.

## Done when

- **D1.** Your top 5 queries are each faster, with before and after plans saved _(needs a real run)_  
  _Evidence:_ plans/before and plans/after for 5 queries with timings
- **D2.** You can explain why a table grew after updates and how vacuum fixed it _(needs a real run)_  
  _Evidence:_ results/pg/ bloat file and README explanation
- **D3.** Queries on the partitioned table touch only the partitions they need _(needs a real run)_  
  _Evidence:_ A plan in plans/ showing only the needed partitions scanned

## Pitfalls and misconceptions

- **Plans without ANALYZE.** Symptom in code: EXPLAIN without ANALYZE or BUFFERS; estimates compared instead of actual times
- **Stale statistics.** Symptom in code: No ANALYZE after bulk load; the planner picks sequential scans
- **Indexing every column.** Symptom in code: Many single-column indexes; writes slow down
- **Partition key not in the query filter.** Symptom in code: Queries on partitioned tables scan every partition

## Check your understanding

1. Why does an UPDATE in Postgres create a new row version?
2. When would a BRIN index beat a B-tree?
3. What does a covering index save, and what does it cost?
4. How does the planner decide to prune partitions?

## Reading

### Start here

- [Use The Index, Luke](https://use-the-index-luke.com): Free guide to indexing for developers. _Covers: M2, indexing_
- [The Internals of PostgreSQL](https://www.interdb.jp/pg/): Free book: storage, MVCC, vacuum, WAL. _Covers: M3, MVCC, vacuum, internals_

### Go deeper

- [PostgreSQL docs: performance tips](https://www.postgresql.org/docs/current/performance-tips.html): EXPLAIN and planner statistics. _Covers: M2, EXPLAIN, statistics_
- [pgMustard EXPLAIN glossary](https://www.pgmustard.com/docs/explain): What each plan node means. _Covers: M2, plan nodes_

### Tools and docs

- [Index types](https://www.postgresql.org/docs/current/indexes-types.html): B-tree, BRIN, GIN and the rest. _Covers: M2, index types_
- [Routine vacuuming](https://www.postgresql.org/docs/current/routine-vacuuming.html): The MVCC milestone. _Covers: M3, vacuum_
- [Table partitioning](https://www.postgresql.org/docs/current/ddl-partitioning.html): The partitioning milestone. _Covers: M4, partitioning_
- [explain.dalibo.com](https://explain.dalibo.com): Plan visualiser. _Covers: M2, plan visualisation_
- [pg_stat_statements](https://www.postgresql.org/docs/current/pgstatstatements.html): Finding expensive queries. _Covers: M1, finding slow queries_
- [pgbench](https://www.postgresql.org/docs/current/pgbench.html): Load generation. _Covers: M3, load generation_
- [Logical replication](https://www.postgresql.org/docs/current/logical-replication.html): Publications and subscriptions. _Covers: M5, replication_

Repo conventions: see conventions.md.
