// Evaluation data: data engineering and streaming. Same shape as evals-ai.js.
window.E = window.E || {};
Object.assign(window.E, {

lake: {
 g: [
  ["scripts/load.py; results/lake/DATE-load.json with row counts per month and snapshot ids", "Local disk only, or fewer than 12 months", "12 months in an S3-compatible store behind a SQL or REST catalog", "Idempotent reloads (re-running a month doesn't duplicate rows) and a compaction step"],
  ["scripts/evolve.py; results/lake/DATE-evolution.md with each query and its output", "One of the three features shown", "Time travel, a schema change and a partition change, each with output", "A bad write rolled back as well"],
  ["queries/ per engine; results/lake/DATE-engines.csv", "One engine", "Two engines read the same table and return the same results", "Three engines, with timings and plans"],
  ["docs/adr/ on the format choice; results/lake/DATE-format-compare.csv", "Qualitative notes only", "Setup steps and query timings compared", "Concurrent writers compared too"]
 ],
 d: [
  "results/lake/ evolution file with a query by snapshot id or timestamp and its output",
  "results/lake/DATE-engines.csv with matching row counts or checksums from two engines reading the same table",
  "README section explaining manifests, with a listing of the table's real metadata files"
 ],
 m: [
  "results/lake/DATE-raw-counts.csv lists DuckDB row counts per month over the raw Parquet.",
  "results/lake/DATE-load.json shows an Iceberg table with two or more snapshots, plus a listing of its metadata files.",
  "The warehouse in config points at object storage behind a catalog, and results/lake/DATE-load.json lists 12 months.",
  "results/lake/DATE-engines.csv shows a second engine reading the same table, and results/lake/DATE-format-compare.csv compares Iceberg with DuckLake.",
  "results/lake/DATE-evolution.md shows a new column, a partition change and a rollback, each with its query and output."
 ],
 r: ["G1", "G2", "G3", "G4", "D1", "D2"],
 t: {
  "https://www.cidrdb.org/cidr2021/papers/cidr2021_paper17.pdf": ["M2", "lakehouse concept"],
  "https://iceberg.apache.org/docs/latest/": ["M2", "M5", "evolution", "time travel"],
  "https://iceberg.apache.org/spec/": ["M2", "manifests", "snapshots"],
  "https://ducklake.select": ["M5", "format comparison"],
  "https://github.com/seaweedfs/seaweedfs": ["M3", "object storage"],
  "https://github.com/lakekeeper/lakekeeper": ["M3", "REST catalog"],
  "https://iceberg.apache.org/spark-quickstart/": ["M4", "Spark engine"],
  "https://py.iceberg.apache.org": ["M2", "M5", "Python client"],
  "https://duckdb.org/docs/": ["M1", "M4", "DuckDB engine"],
  "https://trino.io/docs/current/": ["M4", "Trino engine"],
  "https://garagehq.deuxfleurs.fr": ["M3", "object storage"],
  "https://www.nyc.gov/site/tlc/about/tlc-trip-record-data.page": ["M1", "dataset"]
 },
 p: [
  ["Nanosecond timestamps", "UnsupportedPyArrowTypeException on timestamp[ns] during append"],
  ["Many tiny files", "One small append per day, slow scans and no compaction"],
  ["Relative warehouse paths", "warehouse=file://warehouse without an absolute path; other directories can't find the files"],
  ["Data committed to Git", "data/raw/*.parquet tracked instead of ignored with a download script"]
 ],
 q: [
  "What's the difference between a manifest list and a manifest file?",
  "How does partition evolution avoid rewriting old data?",
  "Why can two engines safely read the same table?",
  "What do you give up when you expire snapshots?"
 ]
},

elt: {
 g: [
  ["pipelines/ dlt code; schedule definition; load info in results/runs/", "One source", "Both sources load incrementally on a schedule", "Schema-change alerts as well"],
  ["dbt models in models/staging, models/intermediate and models/marts; at least one incremental model; dbt tests in schema YAML", "No incremental model", "All three layers and an incremental model with a unique key", "A snapshot (slowly changing dimension) model too"],
  ["Dagster definitions; backfill evidence in results/runs/", "Assets without partitions", "Daily partitions and a completed backfill", "Sensors and freshness checks"],
  ["dbt or Soda checks; contracts/ YAML; a test where a broken fixture fails", "Checks on marts only", "Failing checks block downstream assets, and one contract is enforced", "Contract checked in CI against a sample of the live source"]
 ],
 d: [
  "results/runs/DATE-idempotency.md: one partition run twice, row counts or hashes compared",
  "tests/ or a results/runs/ log where a broken schema fixture stops the run before the marts",
  "results/runs/DATE-backfill.log for a month of partitions"
 ],
 m: [
  "pipelines/ loads both sources into DuckDB twice, and results/runs/DATE-load-info.json shows the second load fetching only new rows.",
  "dbt build passes, with its output in results/runs/, and includes one incremental model with a unique key.",
  "Dagster definitions load, results/runs/DATE-backfill.log shows a completed backfill, and results/runs/DATE-idempotency.md shows one partition run twice with matching hashes.",
  "A test with a broken fixture fails the checks and stops the run before the marts, and contracts/ holds one enforced contract.",
  "The CI workflow builds only changed models (state:modified+) against a sample, shown in a CI log in results/runs/."
 ],
 r: ["G1", "G3", "D1", "D3"],
 t: {
  "https://maximebeauchemin.medium.com/functional-data-engineering-a-modern-paradigm-for-batch-data-processing-2327ec32c42a": ["M1", "M3", "idempotency", "partitions"],
  "https://www.oreilly.com/library/view/fundamentals-of-data/9781098108298/": ["M1", "M2", "M3", "data lifecycle"],
  "https://datacontract.com": ["M4", "data contracts"],
  "https://docs.getdbt.com/best-practices": ["M2", "layering"],
  "https://gtfs.org/documentation/schedule/reference/": ["M1", "source format"],
  "https://github.com/datacontract/datacontract-cli": ["M4", "contract tests"],
  "https://docs.getdbt.com/docs/build/incremental-models": ["M2", "incremental models"],
  "https://docs.getdbt.com/reference/node-selection/methods": ["M5", "slim CI"],
  "https://docs.dagster.io": ["M3", "assets", "partitions", "backfills"],
  "https://dlthub.com/docs/intro": ["M1", "ingestion"],
  "https://docs.getdbt.com": ["M2", "modelling", "tests"],
  "https://docs.soda.io": ["M4", "quality checks"],
  "https://open-meteo.com/en/docs": ["M1", "source API"]
 },
 p: [
  ["Incremental logic that isn't idempotent", "Incremental filter on now() rather than the partition key"],
  ["Checks that only warn", "severity: warn on key tests"],
  ["Mixed time zones", "Timestamps without time zones; daily partitions off by hours"],
  ["Credentials committed", "Passwords in a committed profiles.yml"]
 ],
 q: [
  "Why should a partition run be a pure function of its inputs?",
  "What's the difference between a data contract and a data test?",
  "How does slim CI decide which models to build?",
  "What happens to an incremental model when the upstream schema changes?"
 ]
},

cdc: {
 g: [
  ["docker-compose.yml; connectors/*.json; results/cdc/DATE-events.log", "Inserts only", "Inserts, updates and deletes all observed", "Schema Registry with Avro or Protobuf"],
  ["clickhouse/*.sql; scripts/compare.py; results/cdc/DATE-compare.csv", "Append-only table", "ReplacingMergeTree with a version column and delete handling; counts match", "Per-key checksum comparison"],
  ["results/cdc/DATE-drills.md", "One drill", "Column added and full re-snapshot, both with no data loss", "Connector killed mid-burst as well"],
  ["Outbox table migration; connector config with the outbox router; tests/test_outbox_consumer.py", "Outbox table only", "Domain events routed to their own topics and consumed", "Consumer processing made effectively exactly-once"]
 ],
 d: [
  "results/cdc/ comparison after a scripted burst of inserts, updates and deletes",
  "results/cdc/DATE-drills.md entry for the added column, with a ClickHouse query showing the new column filled",
  "README section on offsets and in-flight events, citing the restart entry in results/cdc/DATE-drills.md"
 ],
 m: [
  "docker-compose.yml starts every service, and results/runs/DATE-compose-up.log shows them all healthy.",
  "connectors/*.json registers a connector, and results/cdc/DATE-events.log shows create, update and delete events for one table.",
  "results/cdc/DATE-compare.csv shows ClickHouse matching Postgres (counts and per-key values) after a scripted burst.",
  "results/cdc/DATE-drills.md records an added column, a connector restart, deletes and an offset replay, each with before and after counts.",
  "tests/test_outbox_consumer.py reads outbox events from their own topic, and results/cdc/ holds the routed events."
 ],
 r: ["G1", "G2", "G3", "G4", "D1", "D2"],
 t: {
  "https://debezium.io/documentation/reference/stable/tutorial.html": ["M1", "M2", "first connector"],
  "https://microservices.io/patterns/data/transactional-outbox.html": ["M5", "outbox pattern"],
  "https://martin.kleppmann.com/2015/03/04/turning-the-database-inside-out.html": ["M2", "log-based integration"],
  "https://dataintensive.net": ["M4", "replication", "streams"],
  "https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html": ["M5", "outbox routing"],
  "https://clickhouse.com/docs/en/engines/table-engines/integrations/kafka": ["M3", "Kafka engine"],
  "https://clickhouse.com/docs/en/engines/table-engines/mergetree-family/replacingmergetree": ["M3", "deduplication", "deletes"],
  "https://debezium.io/documentation/": ["M2", "M4", "connector options"],
  "https://docs.redpanda.com": ["M1", "broker", "Schema Registry"],
  "https://clickhouse.com/docs": ["M3", "ClickHouse"]
 },
 p: [
  ["Deletes never reach the sink", "ReplacingMergeTree without an is_deleted column; deleted rows remain"],
  ["FINAL on every query", "Every ClickHouse query uses FINAL and gets slow"],
  ["Updates without before-images", "REPLICA IDENTITY left at default where old values are needed"],
  ["Replication slot left behind", "Slot not dropped after teardown; Postgres disk keeps growing"],
  ["TOAST columns overwritten on update", "Default replica identity, so unchanged large columns arrive as __debezium_unavailable_value and overwrite real values in ClickHouse"]
 ],
 q: [
  "Why does CDC read the write-ahead log instead of polling tables?",
  "What problem does the outbox pattern solve that raw table CDC doesn't?",
  "When does ReplacingMergeTree actually remove duplicates?",
  "What happens to events in flight when Kafka Connect restarts?"
 ]
},

stream: {
 g: [
  ["producer/ code; topic config; results/stream/DATE-ingest.log with event rates", "Runs briefly by hand", "Runs continuously with reconnects and a User-Agent set", "Both Wikimedia and Jetstream ingested"],
  ["sql/ or code for the views; results/stream/DATE-windows.csv sample output", "One window type", "Tumbling and sliding (hop) windows both produce output", "Session windows or top-N too"],
  ["Watermark config; results/stream/DATE-lateness.csv with the share of late events", "Event time used, but lateness not measured", "Watermarks configured, and late events counted where they're still visible (in the producer, or a second source without a watermark), since the engine may drop events behind the watermark", "Late events routed to a side output and reconciled"],
  ["Grafana dashboard JSON in grafana/; alert rule; results/stream/ alert notification log", "Dashboard without alerts", "Live dashboard and a spike alert that fired", "Alert thresholds derived from history rather than guessed"]
 ],
 d: [
  "results/runs/ log measuring time from event to display, with p95 under 10 seconds",
  "results/stream/ lateness file and README explanation",
  "results/runs/DATE-restart.md comparing window counts before and after an engine restart"
 ],
 m: [
  "producer/ runs continuously with reconnects, and results/stream/DATE-ingest.log shows event rates over 30+ minutes.",
  "sql/ defines the windowed views, and results/stream/DATE-windows.csv holds tumbling and hop output.",
  "results/stream/DATE-lateness.csv gives the share of late events, with the watermark setting in sql/.",
  "grafana/ holds the dashboard JSON and alert rule, and results/stream/ holds a fired alert.",
  "(Stretch) results/stream/ shows aggregates landing in an Iceberg table in the lakehouse project."
 ],
 r: ["G1", "G2", "G3", "G4", "D1", "D2", "D3"],
 t: {
  "https://www.oreilly.com/radar/the-world-beyond-batch-streaming-101/": ["M2", "M3", "event time", "windows"],
  "https://www.oreilly.com/radar/the-world-beyond-batch-streaming-102/": ["M3", "triggers", "watermarks"],
  "https://www.vldb.org/pvldb/vol8/p1792-Akidau.pdf": ["M3", "Dataflow model"],
  "https://docs.redpanda.com": ["M1", "broker"],
  "https://grafana.com/docs/grafana/latest/datasources/postgres/": ["M4", "dashboards"],
  "https://stream.wikimedia.org/?doc": ["M1", "source stream"],
  "https://github.com/bluesky-social/jetstream": ["M1", "source stream"],
  "https://docs.risingwave.com": ["M2", "M3", "streaming SQL"],
  "https://nightlies.apache.org/flink/flink-docs-stable/docs/dev/table/sql/overview/": ["M2", "alternative engine"],
  "https://github.com/bytewax/bytewax": ["M2", "Python alternative"]
 },
 p: [
  ["Processing time instead of event time", "Windows keyed on arrival time or now(); results shift when replayed"],
  ["No reconnect logic", "The producer dies on the first network blip and leaves a gap"],
  ["Unbounded state", "Group-by over all time without windows; memory keeps growing"],
  ["Alerts tuned on a quiet hour", "Fixed thresholds that fire all day or never"]
 ],
 q: [
  "What does a watermark promise, and what happens to events after it passes?",
  "When would you use a sliding window instead of a tumbling one?",
  "Why can replaying a stream give different results with processing-time windows?",
  "How does a streaming engine avoid double-counting after a restart?"
 ]
},

semantic: {
 g: [
  ["models/ semantic models and metrics YAML; mf validate-configs output in results/", "Fewer than 5 metrics, or defined in dashboards", "5–10 metrics defined once and validated", "Derived and ratio metrics with documentation"],
  ["dashboards/ (Evidence pages) in Git; build passes in CI", "Dashboard queries raw tables", "Every chart reads a named metric", "Dashboard build checked in CI on every pull request"],
  ["Tool code mapping a question to metric, dimensions and filters; tests/test_ask.py", "LLM writes SQL that mentions metrics", "LLM only chooses from listed metrics and dimensions; queries run through the layer", "Exposed through your MCP server"],
  ["eval/questions.csv (20 with answers); results/semantic/DATE-compare.csv", "Fewer than 20 questions", "Both routes scored on 20 questions", "Failure categories analysed in README"]
 ],
 d: [
  "Search of dashboards/ shows no raw-table queries; each chart names a metric",
  "results/semantic/ comparison file and README explanation",
  "CI workflow building dashboards/ on pull requests, or a reviewed dashboard pull request linked in PROGRESS.md"
 ],
 m: [
  "dbt build passes, with its output in results/runs/, using marts from the ELT project or the jaffle-shop sample.",
  "results/semantic/DATE-validate.txt shows mf validate-configs passing, plus one mf query result.",
  "dashboards/ builds locally, with each chart reading a named metric.",
  "tests/test_ask.py maps sample questions to metric, dimensions and filters.",
  "results/semantic/DATE-compare.csv scores both routes on 20 questions with stored expected answers."
 ],
 r: ["G4", "D2"],
 t: {
  "https://docs.getdbt.com/docs/build/about-metricflow": ["M2", "metrics", "semantic models"],
  "https://benn.substack.com/p/metrics-layer": ["M2", "why a metrics layer"],
  "https://bird-bench.github.io": ["M5", "text-to-SQL difficulty"],
  "https://docs.getdbt.com/docs/build/metricflow-time-spine": ["M2", "time spine"],
  "https://github.com/dbt-labs/jaffle-shop": ["M1", "sample data"],
  "https://cube.dev/docs": ["M2", "alternative layer"],
  "https://docs.evidence.dev": ["M3", "BI as code"],
  "https://superset.apache.org/docs/intro": ["M3", "alternative BI"]
 },
 p: [
  ["Metrics duplicated in dashboards", "SUM() and CASE logic inside dashboard SQL"],
  ["Missing time spine", "mf validate-configs errors about the time spine"],
  ["Letting the LLM free-write SQL", "The tool prompt includes table schemas and asks for SQL"],
  ["Scoring by eye", "No expected answers stored for the 20 questions"]
 ],
 q: [
  "Why is a semantic layer safer than text-to-SQL for an LLM?",
  "What is a time spine for?",
  "How would you handle a question your metrics can't answer?",
  "Where should the definition of active user live, and who owns it?"
 ]
},

catalog: {
 g: [
  ["dbt-ol run logs; orchestrator lineage config; results/lineage/DATE-events.json sample", "dbt only", "Events from dbt and the orchestrator", "Custom events from your own scripts with the Python client"],
  ["Column-level facets in results/lineage/ events; an export from the lineage API of one column's path", "Table-level lineage only", "Column-level lineage from source to mart", "Lineage through to dashboards"],
  ["Owners, descriptions and glossary terms in metadata/*.yml (or dbt meta); optional OpenMetadata export in results/", "A few descriptions", "Every key table has owner, description and glossary terms", "Ownership checked in CI"],
  [".github/workflows/ impact job; script querying the lineage API", "Script runs by hand", "Pull requests get a list of affected downstream assets", "Merges blocked for unowned or critical downstream assets"]
 ],
 d: [
  "results/lineage/ lineage-API export tracing one mart column back to its source field",
  "Owner field for every key table in metadata/*.yml, and a check listing tables without owners that returns none",
  "results/runs/ log of the impact comment on a pull request, with the pull request linked in PROGRESS.md"
 ],
 m: [
  "README How to run starts Marquez, and results/lineage/DATE-marquez-api.json (from its API) lists the example namespaces.",
  "results/lineage/DATE-events.json holds events from a dbt-ol run, including a columnLineage facet.",
  "results/lineage/ holds an event from an orchestrator run, in the same namespace as dbt's events.",
  "metadata/*.yml (or dbt meta in models/) gives every key table an owner, description and glossary terms.",
  "The impact job in .github/workflows/ runs on pull requests, and results/runs/ holds a log of its comment for a changed model."
 ],
 r: ["G1", "G2", "G4", "D1", "D3"],
 t: {
  "https://openlineage.io/docs/": ["M2", "M3", "OpenLineage model"],
  "https://openlineage.io/docs/integrations/dbt": ["M2", "dbt integration"],
  "https://github.com/OpenLineage/OpenLineage/tree/main/spec": ["M2", "column-level facets"],
  "https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/index.html": ["M3", "orchestrator integration"],
  "https://openlineage.io/docs/client/python": ["M3", "custom events"],
  "https://github.com/MarquezProject/marquez": ["M1", "M5", "lineage API"],
  "https://docs.open-metadata.org": ["M4", "catalog", "ownership"],
  "https://datahubproject.io/docs/": ["M4", "alternative catalog"]
 },
 p: [
  ["Namespaces that don't match", "Different OPENLINEAGE_NAMESPACE values, so the same dataset appears twice"],
  ["Port 5000 taken on macOS", "Runtime only: Marquez API fails to start or curl reaches AirPlay"],
  ["Ownership as a one-off", "Owners set in the UI only, with no file in the repo"],
  ["Impact check that lists everything", "Lineage query walks the entire graph rather than the changed nodes"]
 ],
 q: [
  "What does column-level lineage tell you that table-level lineage doesn't?",
  "What is a run, a job and a dataset in OpenLineage?",
  "How would you make ownership stay accurate over time?",
  "Why run impact analysis before merge rather than after deploy?"
 ]
},

bench: {
 g: [
  ["scripts/gen_tpch.sh; results/bench/DATE-datasets.json with sizes and row counts", "One scale factor", "Scale factors 1, 10 and 30 generated", "Also 100, or a skewed variant"],
  ["Per-engine query runners; results/bench/DATE-SF-times.csv", "Some engines or queries missing", "All 22 queries on all four engines, each the median of 3 warm runs after one warm-up, with failures recorded", "5+ runs per query with variance reported, and cold-cache runs measured separately"],
  ["Peak memory captured; results/bench/DATE-memory.csv; notes on spills or out-of-memory errors", "Time only", "Time and peak memory for every run, out-of-memory points identified", "Memory limits varied deliberately"],
  ["plans/ with EXPLAIN output for the slowest queries; analysis in README", "Plans saved without analysis", "Differences on the slowest queries explained from plans", "A change (setting or rewrite) proved from the plan"]
 ],
 d: [
  "results/bench/ memory file showing each engine's out-of-memory point",
  "plans/ and the README explanation",
  "README with hardware, versions, thread counts and the exact commands"
 ],
 m: [
  "results/bench/DATE-datasets.json lists Parquet sizes and row counts for each scale factor, matching TPC-H's expected counts (lineitem is about 6 million rows per scale factor).",
  "Each engine's runner writes a row with time and peak RSS for query 1 to results/bench/.",
  "results/bench/DATE-SF-times.csv covers 22 queries × 4 engines at SF1 and SF10, plus SF30 runs or their recorded failures.",
  "plans/ holds annotated EXPLAIN output for the 3 slowest queries on each engine.",
  "README Results has the charts, hardware, versions, thread counts and exact commands."
 ],
 r: ["G1", "G2", "G3", "G4", "D1", "D2"],
 t: {
  "https://www.cidrdb.org/cidr2005/papers/P19.pdf": ["M4", "vectorized execution"],
  "https://15445.courses.cs.cmu.edu": ["M4", "query execution"],
  "https://15721.courses.cs.cmu.edu": ["M4", "analytical engines"],
  "https://benchmark.clickhouse.com": ["M5", "published benchmarks"],
  "https://github.com/sharkdp/hyperfine": ["M2", "timing"],
  "https://www.tpc.org/tpch/": ["M1", "benchmark definition"],
  "https://duckdb.org/docs/": ["M1", "M2", "DuckDB"],
  "https://docs.pola.rs": ["M2", "Polars"],
  "https://datafusion.apache.org": ["M2", "DataFusion"],
  "https://spark.apache.org/docs/latest/": ["M2", "Spark"]
 },
 p: [
  ["Timing data loading with the query", "File reading and query both inside the timed block for some engines but not others"],
  ["Unequal thread counts", "Engines left at different default thread settings"],
  ["Warm vs cold cache mixed", "No warm-up runs, or warm-up for some engines only"],
  ["Missing Java for Spark", "Runtime only: PySpark failing with a Java gateway error"]
 ],
 q: [
  "Why are columnar, vectorized engines fast on analytical queries?",
  "What happens when a hash join's build side doesn't fit in memory?",
  "What makes a benchmark fair and reproducible?",
  "At what point would you actually need a distributed engine?"
 ]
},

pgdeep: {
 g: [
  ["scripts/load.sql; results/pg/DATE-top-queries.csv from pg_stat_statements", "Data loaded, slow queries not identified", "10M+ rows and the top queries listed by total time", "50M rows and a realistic workload script"],
  ["plans/before/ and plans/after/ EXPLAIN (ANALYZE, BUFFERS) output; index DDL", "Indexes added without before-and-after plans", "Top 5 queries each at least 2× faster (or the reason one can't be is explained), with saved plans and the index type justified", "BRIN or GIN used where it beats B-tree, with evidence"],
  ["results/pg/DATE-bloat.csv tracking dead tuples and table size over a pgbench run", "Observed but not recorded", "Bloat growth and vacuum recovery recorded", "Autovacuum settings tuned and the effect shown"],
  ["Partitioned table DDL; plans in plans/ showing pruning; replication config and results/pg/DATE-replica.md with the lag check", "Only one of the two", "Partition pruning shown in plans and a working logical replica", "Partition maintenance automated"]
 ],
 d: [
  "plans/before and plans/after for 5 queries with timings",
  "results/pg/ bloat file and README explanation",
  "A plan in plans/ showing only the needed partitions scanned"
 ],
 m: [
  "results/pg/DATE-top-queries.csv lists the top queries by total time from pg_stat_statements over 10M+ rows.",
  "plans/before/ and plans/after/ hold EXPLAIN (ANALYZE, BUFFERS) output for the top 5 queries.",
  "results/pg/DATE-bloat.csv tracks dead tuples and table size through a pgbench run and a vacuum.",
  "plans/ shows partition pruning for a query filtered on the partition key.",
  "results/pg/DATE-replica.md shows the subscription in sync, with matching row counts and a lag reading."
 ],
 r: ["G1", "G2", "G3", "G4", "D1", "D2", "D3"],
 t: {
  "https://use-the-index-luke.com": ["M2", "indexing"],
  "https://www.interdb.jp/pg/": ["M3", "MVCC", "vacuum", "internals"],
  "https://www.postgresql.org/docs/current/performance-tips.html": ["M2", "EXPLAIN", "statistics"],
  "https://www.pgmustard.com/docs/explain": ["M2", "plan nodes"],
  "https://www.postgresql.org/docs/current/indexes-types.html": ["M2", "index types"],
  "https://www.postgresql.org/docs/current/routine-vacuuming.html": ["M3", "vacuum"],
  "https://www.postgresql.org/docs/current/ddl-partitioning.html": ["M4", "partitioning"],
  "https://explain.dalibo.com": ["M2", "plan visualisation"],
  "https://www.postgresql.org/docs/current/pgstatstatements.html": ["M1", "finding slow queries"],
  "https://www.postgresql.org/docs/current/pgbench.html": ["M3", "load generation"],
  "https://www.postgresql.org/docs/current/logical-replication.html": ["M5", "replication"]
 },
 p: [
  ["Plans without ANALYZE", "EXPLAIN without ANALYZE or BUFFERS; estimates compared instead of actual times"],
  ["Stale statistics", "No ANALYZE after bulk load; the planner picks sequential scans"],
  ["Indexing every column", "Many single-column indexes; writes slow down"],
  ["Partition key not in the query filter", "Queries on partitioned tables scan every partition"]
 ],
 q: [
  "Why does an UPDATE in Postgres create a new row version?",
  "When would a BRIN index beat a B-tree?",
  "What does a covering index save, and what does it cost?",
  "How does the planner decide to prune partitions?"
 ]
},

privacy: {
 g: [
  ["scripts/generate.py with a fixed seed; eval/pii_truth.csv recording where PII was placed", "Columns only, no free text", "PII in columns and free text, with a ground-truth record", "Several locales and harder cases such as addresses inside sentences"],
  ["scripts/detect.py; results/privacy/DATE-detection.csv with precision and recall per entity type", "Detection run but not measured", "Precision and recall per entity type against ground truth, with recall of at least 0.9 for emails and phone numbers (or the gap explained)", "Custom recognizers added and their effect measured"],
  ["dbt models or scripts for restricted and safe layers; access rules; tests/test_no_raw_pii.py scanning downstream tables", "Masking applied, but raw values still downstream", "Raw PII only in the restricted layer, checked by a test", "Key rotation and access logging"],
  ["scripts/erase.py; results/privacy/DATE-erasure.md showing tables, snapshots and files checked", "Rows deleted, snapshots or files not checked", "Person gone from tables, snapshots and data files, verified by script", "Erasure automated with an audit record"],
  ["results/privacy/DATE-kanon.csv with k per quasi-identifier group; docs/adr on the release", "Extract created without a risk check", "k-anonymity checked with k ≥ 5 for every group", "Differential privacy for aggregates with a stated epsilon"]
 ],
 d: [
  "results/privacy/ detection file",
  "tests/test_no_raw_pii.py passing",
  "results/privacy/ erasure file with a file-level check"
 ],
 m: [
  "scripts/generate.py (fixed seed) and eval/pii_truth.csv are committed, with synthetic data only.",
  "results/privacy/DATE-detection.csv has precision and recall per entity type.",
  "tests/test_no_raw_pii.py passes against the safe layers.",
  "results/privacy/DATE-erasure.md shows the person gone from tables, snapshots and data files, with a file-level check.",
  "results/privacy/DATE-kanon.csv shows k ≥ 5 for every quasi-identifier group in the extract."
 ],
 r: ["G2", "G4", "G5", "D1", "D3"],
 t: {
  "https://gdpr-info.eu": ["M3", "M4", "legal basis", "erasure"],
  "https://csrc.nist.gov/pubs/sp/800/122/final": ["M1", "M2", "what counts as PII"],
  "https://csrc.nist.gov/pubs/sp/800/188/final": ["M3", "M5", "de-identification", "re-identification risk"],
  "https://arxiv.org/abs/cs/0610105": ["M5", "re-identification attacks"],
  "https://opendp.org": ["M5", "differential privacy"],
  "https://presidio.dataprivacystack.org/": ["M2", "M3", "detection", "anonymization"],
  "https://faker.readthedocs.io": ["M1", "synthetic data"],
  "https://iceberg.apache.org/docs/latest/maintenance/": ["M4", "snapshot expiry", "orphan files"],
  "https://py.iceberg.apache.org": ["M4", "deletes"],
  "https://docs.getdbt.com": ["M3", "safe layers"]
 },
 p: [
  ["Plain hashes as pseudonyms", "sha256(email) with no key; reversible by hashing likely emails"],
  ["Trusting detection without measuring it", "No ground-truth file; detector output treated as complete"],
  ["Erasure that stops at the table", "DELETE run but old snapshots and data files never checked"],
  ["Real personal data in the repo", "Real names or exports in data/ or eval/"],
  ["Pseudonymisation key in the repo", "HMAC key in code, dbt vars or a committed .env, so anyone with the repo can reverse the pseudonyms"]
 ],
 q: [
  "What is the difference between pseudonymization and anonymization?",
  "Why does a keyed hash protect better than a plain hash?",
  "How can a dataset with no names still identify people?",
  "Why is deletion harder on immutable storage formats?"
 ]
}

});
