// Project guides: data engineering and streaming
window.G = window.G || {};
Object.assign(window.G, {

lake: {
 why: "Open table formats (Iceberg, Delta, DuckLake) are now the default storage layer for analytics. Building a lakehouse on your laptop shows what the format actually does: snapshots, schema evolution and the separation of storage from the engines that query it.",
 goals: [
  "Load a year of NYC taxi trips into Iceberg tables in an S3-compatible object store",
  "Use time travel, schema evolution and partition evolution on purpose",
  "Query the same tables from DuckDB and Trino (or Spark)",
  "Compare Iceberg with DuckLake on setup effort and query speed"
 ],
 phases: [
  ["Files first", "Download monthly Parquet files and query them directly with DuckDB to get a feel for the data."],
  ["Iceberg on local disk", "PyIceberg with a SQLite catalog; append month by month; inspect the metadata files."],
  ["Object storage", "Move the warehouse to Garage, SeaweedFS or MinIO, behind a catalog (keep the SQL catalog, or try a REST catalog)."],
  ["Engines and formats", "Query from DuckDB and Trino; compare plans and timings. Load the same months into DuckLake and compare setup effort and query speed with Iceberg."],
  ["Evolve", "Add a column, change partitioning from month to day, roll back a bad write with time travel."]
 ],
 start: [
  ["Download a month of trips (about 50 MB).", `mkdir -p raw && curl -L -o raw/yellow_2024-01.parquet \\
  https://d37ci6vzurbjkk.cloudfront.net/trip-data/yellow_tripdata_2024-01.parquet`],
  ["Install PyIceberg with the SQLite catalog, plus DuckDB.", `uv init lakehouse && cd lakehouse
uv add "pyiceberg[sql-sqlite,pyarrow]" duckdb`],
  ["Create a catalog and an Iceberg table, and append the file.", `import os, pyarrow.parquet as pq
os.environ["PYICEBERG_DOWNCAST_NS_TIMESTAMP_TO_US_ON_WRITE"] = "true"  # Iceberg v2 stores microseconds
from pyiceberg.catalog.sql import SqlCatalog

os.makedirs("warehouse", exist_ok=True)
cat = SqlCatalog("local", uri="sqlite:///warehouse/catalog.db",
                 warehouse=f"file://{os.path.abspath('warehouse')}")
cat.create_namespace_if_not_exists("nyc")
df = pq.read_table("raw/yellow_2024-01.parquet")
tbl = cat.create_table_if_not_exists("nyc.trips", schema=df.schema)
tbl.append(df)
print(tbl.inspect.snapshots())`],
  ["Try DuckLake for comparison, straight from the DuckDB CLI.", `INSTALL ducklake;
ATTACH 'ducklake:meta.ducklake' AS lake (DATA_PATH 'lake_data/');
CREATE TABLE lake.trips AS SELECT * FROM 'raw/*.parquet';
SELECT * FROM lake.snapshots();`]
 ],
 read: {
  start: [
   ["Lakehouse paper (Armbrust et al., CIDR 2021)", "https://www.cidrdb.org/cidr2021/papers/cidr2021_paper17.pdf", "Why warehouses moved onto open formats."],
   ["Apache Iceberg docs", "https://iceberg.apache.org/docs/latest/", "Read the table spec overview and 'evolution' pages."]
  ],
  deep: [
   ["Iceberg table spec", "https://iceberg.apache.org/spec/", "Metadata, manifests and snapshots in detail."],
   ["DuckLake", "https://ducklake.select", "A format that keeps metadata in a SQL database."]
  ],
  docs: [
   ["SeaweedFS", "https://github.com/seaweedfs/seaweedfs", "Alternative S3-compatible store."],
   ["Lakekeeper", "https://github.com/lakekeeper/lakekeeper", "Iceberg REST catalog for the object-storage milestone."],
   ["Iceberg Spark quickstart", "https://iceberg.apache.org/spark-quickstart/", "For the Spark engine comparison."],
   ["PyIceberg", "https://py.iceberg.apache.org", "Python client and catalogs."],
   ["DuckDB docs", "https://duckdb.org/docs/", "Iceberg and DuckLake extensions."],
   ["Trino", "https://trino.io/docs/current/", "Iceberg connector."],
   ["Garage", "https://garagehq.deuxfleurs.fr", "Lightweight self-hosted S3 store."],
   ["NYC TLC trip records", "https://www.nyc.gov/site/tlc/about/tlc-trip-record-data.page", "The dataset."]
  ]
 },
 done: ["You can query the table as it was before yesterday's load", "Two engines read the same table without copying data", "You can explain what a manifest file is"]
},

elt: {
 why: "Orchestration, incremental loading and data quality are the day-to-day of data engineering. Building a small pipeline with asset-based orchestration and contracts teaches the habits that keep production pipelines boring.",
 goals: [
  "Ingest two public APIs (Open-Meteo weather and a GTFS transit feed) on a schedule with dlt",
  "Model them in dbt with staging, intermediate and mart layers, using incremental models",
  "Orchestrate everything as Dagster assets with lineage, partitions and backfills",
  "Quality checks that stop bad data before the marts, plus a data contract for one source"
 ],
 phases: [
  ["Ingest", "dlt pipelines into DuckDB, with incremental cursors and schema evolution handled."],
  ["Model", "dbt project with sources, tests and one incremental model."],
  ["Orchestrate", "Wrap dlt and dbt as Dagster assets; add a daily schedule and partitions; run one partition twice and check the results match."],
  ["Quality", "dbt tests plus Soda or datacontract-cli checks; failing checks block downstream assets."],
  ["CI", "GitHub Actions that builds only changed models against a small sample."]
 ],
 start: [
  ["Install the tools.", `uv init weather-pipeline && cd weather-pipeline
uv add "dlt[duckdb]" dbt-duckdb dagster dagster-webserver dagster-dbt dagster-dlt`],
  ["Scaffold a dlt REST API pipeline and point it at Open-Meteo (no key needed).", `uv run dlt init rest_api duckdb`],
  ["Create the dbt project on the same DuckDB file.", `uv run dbt init transform`],
  ["Follow the Dagster quickstart to create a project, load the dbt project with dagster-dbt and the dlt source with dagster-dlt, then start the UI.", `uv run dagster dev`],
  ["Write one data contract (YAML) for the weather source before you add more sources.", null]
 ],
 read: {
  start: [
   ["Functional Data Engineering (Maxime Beauchemin)", "https://maximebeauchemin.medium.com/functional-data-engineering-a-modern-paradigm-for-batch-data-processing-2327ec32c42a", "Idempotent, partitioned, reproducible pipelines."],
   ["Fundamentals of Data Engineering (Reis and Housley)", "https://www.oreilly.com/library/view/fundamentals-of-data/9781098108298/", "Book: the whole lifecycle."]
  ],
  deep: [
   ["Data Contract Specification", "https://datacontract.com", "A YAML standard for contracts, with a CLI."],
   ["dbt best-practice guides", "https://docs.getdbt.com/best-practices", "Project structure and layering."]
  ],
  docs: [
   ["GTFS reference", "https://gtfs.org/documentation/schedule/reference/", "The transit feed format you ingest."],
   ["datacontract-cli", "https://github.com/datacontract/datacontract-cli", "Testing data against a contract."],
   ["dbt incremental models", "https://docs.getdbt.com/docs/build/incremental-models", "The incremental model in milestone 2."],
   ["dbt state selection (slim CI)", "https://docs.getdbt.com/reference/node-selection/methods", "Building only changed models in CI."],
   ["Dagster", "https://docs.dagster.io", "Assets, partitions, dbt and dlt integrations."],
   ["dlt", "https://dlthub.com/docs/intro", "Python-first ingestion."],
   ["dbt", "https://docs.getdbt.com", "Modelling and tests."],
   ["Soda", "https://docs.soda.io", "Data quality checks."],
   ["Open-Meteo API", "https://open-meteo.com/en/docs", "Free weather data source."]
  ]
 },
 done: ["Re-running any day's partition gives the same result", "A broken source schema stops the pipeline before the marts", "You can backfill a month from the UI"]
},

cdc: {
 why: "Change data capture is how operational data reaches analytics in real time without hammering the source database. It also teaches log-based replication, ordering and the outbox pattern, which show up across distributed systems.",
 goals: [
  "Capture inserts, updates and deletes from Postgres with Debezium into Redpanda",
  "Land them in ClickHouse as an up-to-date table using ReplacingMergeTree",
  "Handle a schema change and a full re-snapshot without data loss",
  "Implement the outbox pattern for domain events alongside raw table CDC"
 ],
 phases: [
  ["Compose stack", "Postgres with logical replication, Redpanda, Kafka Connect with Debezium, ClickHouse."],
  ["First connector", "Capture one table; watch the change events in Redpanda Console."],
  ["Sink", "ClickHouse Kafka engine plus a materialized view into a ReplacingMergeTree table."],
  ["Failure drills", "Add a column, restart connectors, delete rows, replay from an offset."],
  ["Outbox", "Write domain events to an outbox table in the same transaction and route them with Debezium's outbox transform."]
 ],
 start: [
  ["Create a docker-compose.yml with these services (see the Debezium tutorial for full examples).", `services:
  postgres:
    image: postgres:18
    command: ["postgres", "-c", "wal_level=logical"]
    environment: { POSTGRES_PASSWORD: pg }
    ports: ["5432:5432"]
  redpanda:
    image: docker.redpanda.com/redpandadata/redpanda:latest
    command: ["redpanda", "start", "--mode", "dev-container", "--kafka-addr", "0.0.0.0:9092", "--advertise-kafka-addr", "redpanda:9092"]
  connect:
    image: quay.io/debezium/connect:latest
    environment: { BOOTSTRAP_SERVERS: "redpanda:9092", GROUP_ID: "1", CONFIG_STORAGE_TOPIC: cfg, OFFSET_STORAGE_TOPIC: off, STATUS_STORAGE_TOPIC: st }
    ports: ["8083:8083"]
  clickhouse:
    image: clickhouse/clickhouse-server:latest
    environment: { CLICKHOUSE_PASSWORD: ch }
    ports: ["8123:8123"]`],
  ["Start it, create the orders table first (docker compose exec postgres psql -U postgres), then register the connector.", `docker compose up -d
curl -X POST localhost:8083/connectors -H "Content-Type: application/json" -d '{
  "name": "shop",
  "config": {
    "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
    "plugin.name": "pgoutput",
    "database.hostname": "postgres", "database.port": "5432",
    "database.user": "postgres", "database.password": "pg", "database.dbname": "postgres",
    "topic.prefix": "shop", "table.include.list": "public.orders"
  }}'`],
  ["Insert, update and delete rows, and watch events arrive.", `docker compose exec redpanda rpk topic consume shop.public.orders -n 3`]
 ],
 read: {
  start: [
   ["Debezium tutorial", "https://debezium.io/documentation/reference/stable/tutorial.html", "A guided first run."],
   ["Transactional outbox pattern", "https://microservices.io/patterns/data/transactional-outbox.html", "Why and how."],
   ["Turning the database inside-out (Martin Kleppmann)", "https://martin.kleppmann.com/2015/03/04/turning-the-database-inside-out.html", "The idea behind log-based integration."]
  ],
  deep: [
   ["Designing Data-Intensive Applications", "https://dataintensive.net", "Chapters 5 and 11: replication and streams."]
  ],
  docs: [
   ["Debezium outbox event router", "https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html", "The outbox milestone."],
   ["ClickHouse Kafka table engine", "https://clickhouse.com/docs/en/engines/table-engines/integrations/kafka", "Reading topics into ClickHouse."],
   ["ClickHouse ReplacingMergeTree", "https://clickhouse.com/docs/en/engines/table-engines/mergetree-family/replacingmergetree", "Keeping the latest version of each row."],
   ["Debezium docs", "https://debezium.io/documentation/", "Connectors and transforms."],
   ["Redpanda docs", "https://docs.redpanda.com", "Kafka-compatible broker, rpk and Schema Registry."],
   ["ClickHouse docs", "https://clickhouse.com/docs", "Kafka engine and ReplacingMergeTree."]
  ]
 },
 done: ["ClickHouse matches Postgres after a burst of inserts, updates and deletes", "A column added in Postgres shows up downstream without manual fixes", "You can explain what happens to in-flight events when Connect restarts"]
},

stream: {
 why: "Stream processing asks different questions from batch: when is a window complete, what about late data, where does state live? A live public firehose gives you real volume and real disorder for free.",
 goals: [
  "Ingest the Wikimedia recent-changes stream or Bluesky Jetstream into Redpanda",
  "Compute tumbling and sliding window aggregates (edits per wiki per minute, trending hashtags)",
  "Handle late and out-of-order events with watermarks",
  "Show results live in Grafana and alert on spikes"
 ],
 phases: [
  ["Producer", "A small Python service reading the SSE or WebSocket stream and writing JSON to a topic."],
  ["Streaming SQL", "RisingWave (or Flink SQL) source over the topic and materialized views for windows."],
  ["Time", "Use event time with watermarks; measure how many events arrive late."],
  ["Serve", "Grafana reading the views; a spike alert."],
  ["Persist (stretch)", "Sink aggregates to Iceberg in the lakehouse project."]
 ],
 start: [
  ["Peek at the raw stream. Wikimedia asks clients to send a descriptive User-Agent; do the same in your producer.", `curl -s -A "my-stream-lab/0.1 (personal project)" https://stream.wikimedia.org/v2/stream/recentchange | head -n 20`],
  ["Run Redpanda and RisingWave.", `docker run -d --name rp -p 9092:9092 --add-host=host.docker.internal:host-gateway \\
  docker.redpanda.com/redpandadata/redpanda:latest \\
  redpanda start --mode dev-container --kafka-addr 0.0.0.0:9092 --advertise-kafka-addr host.docker.internal:9092
docker run -d --name rw -p 4566:4566 --add-host=host.docker.internal:host-gateway \\
  risingwavelabs/risingwave:latest single_node`],
  ["Write a producer that forwards each event to a 'wiki' topic as JSON with wiki, type and ts (copied from meta.dt), using httpx-sse plus confluent-kafka. On Linux, add 127.0.0.1 host.docker.internal to /etc/hosts so the producer can reach the advertised address.", null],
  ["Create a source and a windowed view in RisingWave (connect with psql -h localhost -p 4566 -d dev -U root).", `CREATE SOURCE wiki (wiki varchar, type varchar, ts timestamptz)
WITH (connector='kafka', topic='wiki', properties.bootstrap.server='host.docker.internal:9092')
FORMAT PLAIN ENCODE JSON;

CREATE MATERIALIZED VIEW edits_per_min AS
SELECT wiki, window_start, count(*) AS edits
FROM TUMBLE(wiki, ts, INTERVAL '1 minute')
GROUP BY wiki, window_start;`]
 ],
 read: {
  start: [
   ["Streaming 101 (Tyler Akidau)", "https://www.oreilly.com/radar/the-world-beyond-batch-streaming-101/", "Event time, windows and watermarks explained."],
   ["Streaming 102", "https://www.oreilly.com/radar/the-world-beyond-batch-streaming-102/", "Triggers and accumulation."]
  ],
  deep: [
   ["The Dataflow Model (VLDB 2015)", "https://www.vldb.org/pvldb/vol8/p1792-Akidau.pdf", "The paper behind Beam and modern streaming."]
  ],
  docs: [
   ["Redpanda docs", "https://docs.redpanda.com", "Broker and rpk CLI."],
   ["Grafana PostgreSQL data source", "https://grafana.com/docs/grafana/latest/datasources/postgres/", "Grafana reads RisingWave through the Postgres protocol."],
   ["Wikimedia EventStreams", "https://stream.wikimedia.org/?doc", "Stream list and schema."],
   ["Bluesky Jetstream", "https://github.com/bluesky-social/jetstream", "Lightweight JSON firehose."],
   ["RisingWave", "https://docs.risingwave.com", "Streaming database with Postgres wire protocol."],
   ["Flink SQL", "https://nightlies.apache.org/flink/flink-docs-stable/docs/dev/table/sql/overview/", "Alternative engine."],
   ["Bytewax", "https://github.com/bytewax/bytewax", "Python-native alternative."]
  ]
 },
 done: ["Dashboards update within seconds of real edits", "You know what share of events arrive late and how your windows handle them", "Restarting the engine doesn't lose or double-count windows"]
},

semantic: {
 why: "The same metric computed three ways in three dashboards is the most common analytics failure. A semantic layer defines metrics once, and it is also the safest way to let an LLM answer data questions.",
 goals: [
  "Define 5–10 metrics (revenue, active users, retention) once, in a semantic layer over your dbt models",
  "Serve them to a BI-as-code dashboard kept in Git",
  "Answer plain-English questions by having an LLM pick metrics and dimensions, not write raw SQL",
  "Compare that against unrestricted text-to-SQL on 20 questions"
 ],
 phases: [
  ["Models", "Reuse the ELT project's marts, or load a sample like the jaffle-shop data."],
  ["Metrics", "Semantic models and metrics in dbt MetricFlow, or a Cube data model."],
  ["Dashboards", "Evidence.dev pages that query the metrics; review dashboards in pull requests."],
  ["Ask in English", "An LLM tool that maps a question to metric + group-by + filter, run through the layer."],
  ["Evaluate", "20 questions with known answers: semantic-layer route vs raw text-to-SQL."]
 ],
 start: [
  ["Install MetricFlow for dbt Core with DuckDB.", `uv add "dbt-metricflow[duckdb]"`],
  ["Add a semantic model and a metric to your dbt project (YAML). MetricFlow also needs a time spine model (see the time spine docs), or validation fails. Then query it.", `uv run mf validate-configs
uv run mf query --metrics revenue --group-by metric_time__month`],
  ["Create an Evidence project for dashboards.", `npx degit evidence-dev/template dashboards
cd dashboards && npm install && npm run dev`],
  ["Expose 'list metrics' and 'query metric' as tools through your MCP server project.", null]
 ],
 read: {
  start: [
   ["About MetricFlow (dbt docs)", "https://docs.getdbt.com/docs/build/about-metricflow", "Semantic models, measures and metrics."],
   ["The missing piece of the modern data stack (Benn Stancil)", "https://benn.substack.com/p/metrics-layer", "The essay that started the metrics-layer debate."]
  ],
  deep: [
   ["BIRD text-to-SQL benchmark", "https://bird-bench.github.io", "How hard realistic text-to-SQL really is."]
  ],
  docs: [
   ["MetricFlow time spine", "https://docs.getdbt.com/docs/build/metricflow-time-spine", "Required model for MetricFlow."],
   ["jaffle-shop sample project", "https://github.com/dbt-labs/jaffle-shop", "Sample data if you skip the ELT project."],
   ["Cube", "https://cube.dev/docs", "Alternative semantic layer with APIs."],
   ["Evidence", "https://docs.evidence.dev", "BI as code in Markdown and SQL."],
   ["Apache Superset", "https://superset.apache.org/docs/intro", "Classic open-source BI."]
  ]
 },
 done: ["Every dashboard number comes from a named metric", "The LLM route answers more of your 20 questions correctly than raw text-to-SQL, or you know why not", "Dashboard changes are reviewed as code"]
},

catalog: {
 why: "When a number looks wrong, lineage is how you find out why. Wiring lineage into a catalog teaches metadata standards and makes impact analysis a habit.",
 goals: [
  "Emit OpenLineage events from dbt and Dagster (or Airflow) runs",
  "See column-level lineage from source to dashboard in Marquez or OpenMetadata",
  "Add owners, descriptions and glossary terms to key tables",
  "A CI check that lists downstream assets affected by a pull request"
 ],
 phases: [
  ["Run Marquez", "The reference OpenLineage backend with its UI."],
  ["Emit from dbt", "Wrap dbt with dbt-ol so each run emits lineage, including column-level facets."],
  ["Emit from the orchestrator", "Airflow has a maintained OpenLineage provider; for Dagster, check the current state of its OpenLineage integration before relying on it, or emit events yourself with the OpenLineage Python client."],
  ["Catalog metadata", "Write owners, descriptions and glossary terms for key tables as YAML in the repo (dbt meta works); optionally load them into OpenMetadata for search."],
  ["Impact analysis", "Query the lineage API in CI and comment on PRs with affected assets."]
 ],
 start: [
  ["Start Marquez (API on port 5000, UI on port 3000). On macOS, port 5000 is taken by AirPlay Receiver: turn it off in System Settings or change the port in Marquez's compose file.", `git clone https://github.com/MarquezProject/marquez.git
cd marquez && ./docker/up.sh`],
  ["Install the dbt integration in your ELT project.", `uv add openlineage-dbt`],
  ["Run dbt through the wrapper with the backend URL set.", `OPENLINEAGE_URL=http://localhost:5000 OPENLINEAGE_NAMESPACE=elt uv run dbt-ol run`],
  ["Open http://localhost:3000 and follow a mart back to its source.", null]
 ],
 read: {
  start: [
   ["OpenLineage docs", "https://openlineage.io/docs/", "The standard, its facets and integrations."],
   ["OpenLineage dbt integration", "https://openlineage.io/docs/integrations/dbt", "dbt-ol usage."]
  ],
  deep: [
   ["OpenLineage spec", "https://github.com/OpenLineage/OpenLineage/tree/main/spec", "Run, job and dataset events."]
  ],
  docs: [
   ["Airflow OpenLineage provider", "https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/index.html", "Best-supported orchestrator integration."],
   ["OpenLineage Python client", "https://openlineage.io/docs/client/python", "Emitting events yourself."],
   ["Marquez", "https://github.com/MarquezProject/marquez", "Reference lineage server."],
   ["OpenMetadata", "https://docs.open-metadata.org", "Full catalog with lineage."],
   ["DataHub", "https://datahubproject.io/docs/", "Alternative catalog."]
  ]
 },
 done: ["You can trace any mart column back to its source field", "Every key table has an owner", "Pull requests show what they affect downstream"]
},

bench: {
 why: "Single-node engines now handle data that used to need a cluster. Benchmarking them yourself teaches how vectorized, columnar execution works, and gives you evidence for the 'do we need Spark?' conversation.",
 goals: [
  "Generate TPC-H at scale factors 1, 10 and 30 as Parquet",
  "Run the 22 queries on DuckDB, Polars, DataFusion and Spark (local mode)",
  "Measure time, peak memory and behaviour when data exceeds RAM",
  "Explain the differences by reading query plans"
 ],
 phases: [
  ["Generate data", "DuckDB's tpch extension, exported to Parquet."],
  ["Harness", "One script per engine; hyperfine or a Python timer; record peak RSS."],
  ["Run", "SF1 and SF10 everywhere; SF30 where it fits."],
  ["Explain", "Compare EXPLAIN output for the slowest queries."],
  ["Publish", "A short write-up with charts."]
 ],
 start: [
  ["Generate TPC-H SF10 with DuckDB and export it as Parquet.", `duckdb tpch.db -c "INSTALL tpch; LOAD tpch; CALL dbgen(sf = 10);
EXPORT DATABASE 'tpch_sf10' (FORMAT parquet);"`],
  ["Install the engines. PySpark 4 needs a Java 17+ runtime installed (for example Eclipse Temurin).", `uv init engine-bench && cd engine-bench
uv add duckdb polars datafusion pyspark`],
  ["Borrow query implementations from the Polars benchmark repo rather than writing 22 queries four times.", `git clone https://github.com/pola-rs/polars-benchmark.git`],
  ["Time each run with a fixed number of threads and warm-up runs, and note memory limits.", `hyperfine --warmup 1 "uv run q1_duckdb.py" "uv run q1_polars.py"`]
 ],
 read: {
  start: [
   ["MonetDB/X100: hyper-pipelining query execution (CIDR 2005)", "https://www.cidrdb.org/cidr2005/papers/P19.pdf", "The paper behind vectorized engines."],
   ["CMU 15-445 Database Systems (Andy Pavlo)", "https://15445.courses.cs.cmu.edu", "Free lectures on storage and execution."]
  ],
  deep: [
   ["CMU 15-721 Advanced Database Systems", "https://15721.courses.cs.cmu.edu", "Modern analytical engines in depth."],
   ["ClickBench", "https://benchmark.clickhouse.com", "Public benchmark results to compare against."]
  ],
  docs: [
   ["hyperfine", "https://github.com/sharkdp/hyperfine", "Command-line benchmarking."],
   ["TPC-H", "https://www.tpc.org/tpch/", "Specification."],
   ["DuckDB", "https://duckdb.org/docs/", "tpch extension and EXPLAIN ANALYZE."],
   ["Polars", "https://docs.pola.rs", "Lazy API and streaming engine."],
   ["Apache DataFusion", "https://datafusion.apache.org", "Rust query engine."],
   ["Apache Spark", "https://spark.apache.org/docs/latest/", "Local mode configuration."]
  ]
 },
 done: ["You know at what scale each engine runs out of memory on your machine", "You can explain the slowest query's plan", "The write-up has numbers someone else could reproduce"]
},

pgdeep: {
 why: "Postgres sits under most applications and a growing share of AI and analytics work. Understanding the planner, indexes and MVCC is the most reusable database knowledge there is.",
 goals: [
  "Load a 10–50 million row dataset and find the slowest queries with pg_stat_statements",
  "Fix them with the right index type (B-tree, partial, covering, BRIN, GIN) and prove it with EXPLAIN ANALYZE",
  "Observe MVCC bloat and vacuum behaviour under an update-heavy workload",
  "Partition a large table and set up a logical replica"
 ],
 phases: [
  ["Set up", "Postgres in Docker with pg_stat_statements; generate data with generate_series or load a public dump."],
  ["Plans and indexes", "Work query by query: read the plan, add an index, measure."],
  ["MVCC", "Run pgbench updates; watch dead tuples, table size and autovacuum."],
  ["Partitioning", "Range-partition by month; check partition pruning in plans."],
  ["Replication", "A logical replica of one table, with a lag check. Comparing an analytics query on ClickHouse is a stretch."]
 ],
 start: [
  ["Start Postgres with statement tracking.", `docker run -d --name pg -e POSTGRES_PASSWORD=pg -p 5432:5432 \\
  postgres:18 -c shared_preload_libraries=pg_stat_statements`],
  ["Create the extension and a large synthetic table.", `CREATE EXTENSION pg_stat_statements;
CREATE TABLE events AS
SELECT g AS id,
       (random()*100000)::int AS user_id,
       now() - random() * interval '365 days' AS created_at,
       (array['view','click','buy'])[1 + floor(random()*3)::int] AS kind
FROM generate_series(1, 20000000) g;
ANALYZE events;`],
  ["Read a plan before and after adding an index.", `EXPLAIN (ANALYZE, BUFFERS)
SELECT count(*) FROM events WHERE user_id = 42 AND created_at > now() - interval '30 days';
CREATE INDEX ON events (user_id, created_at);`],
  ["Paste plans into explain.dalibo.com to visualise them.", null]
 ],
 read: {
  start: [
   ["Use The Index, Luke", "https://use-the-index-luke.com", "Free guide to indexing for developers."],
   ["The Internals of PostgreSQL", "https://www.interdb.jp/pg/", "Free book: storage, MVCC, vacuum, WAL."]
  ],
  deep: [
   ["PostgreSQL docs: performance tips", "https://www.postgresql.org/docs/current/performance-tips.html", "EXPLAIN and planner statistics."],
   ["pgMustard EXPLAIN glossary", "https://www.pgmustard.com/docs/explain", "What each plan node means."]
  ],
  docs: [
   ["Index types", "https://www.postgresql.org/docs/current/indexes-types.html", "B-tree, BRIN, GIN and the rest."],
   ["Routine vacuuming", "https://www.postgresql.org/docs/current/routine-vacuuming.html", "The MVCC milestone."],
   ["Table partitioning", "https://www.postgresql.org/docs/current/ddl-partitioning.html", "The partitioning milestone."],
   ["explain.dalibo.com", "https://explain.dalibo.com", "Plan visualiser."],
   ["pg_stat_statements", "https://www.postgresql.org/docs/current/pgstatstatements.html", "Finding expensive queries."],
   ["pgbench", "https://www.postgresql.org/docs/current/pgbench.html", "Load generation."],
   ["Logical replication", "https://www.postgresql.org/docs/current/logical-replication.html", "Publications and subscriptions."]
  ]
 },
 done: ["Your top 5 queries are each faster, with before and after plans saved", "You can explain why a table grew after updates and how vacuum fixed it", "Queries on the partitioned table touch only the partitions they need"]
}

});
