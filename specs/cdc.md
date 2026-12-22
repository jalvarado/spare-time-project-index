# Change data capture into an analytics store

- **id:** `cdc` · **spec:** 1.2
- **Area:** Streaming · **Level:** Advanced · **Time:** 3 weekends · **Cost:** $0 Docker Compose
- **Technologies:** Debezium, Redpanda / Kafka, Schema Registry, ClickHouse, Postgres logical replication

Stream every insert and update from an app's Postgres into ClickHouse in near real time, including schema changes.

## Why

Change data capture is how operational data reaches analytics in real time without hammering the source database. It also teaches log-based replication, ordering and the outbox pattern, which show up across distributed systems.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. Capture inserts, updates and deletes from Postgres with Debezium into Redpanda (needs a real run)

- **Evidence:** docker-compose.yml; connectors/*.json; results/cdc/DATE-events.log
- **Partial:** Inserts only
- **Met:** Inserts, updates and deletes all observed
- **Exceeded:** Schema Registry with Avro or Protobuf

### G2. Land them in ClickHouse as an up-to-date table using ReplacingMergeTree (needs a real run)

- **Evidence:** clickhouse/*.sql; scripts/compare.py; results/cdc/DATE-compare.csv
- **Partial:** Append-only table
- **Met:** ReplacingMergeTree with a version column and delete handling; counts match
- **Exceeded:** Per-key checksum comparison

### G3. Handle a schema change and a full re-snapshot without data loss (needs a real run)

- **Evidence:** results/cdc/DATE-drills.md
- **Partial:** One drill
- **Met:** Column added and full re-snapshot, both with no data loss
- **Exceeded:** Connector killed mid-burst as well

### G4. Implement the outbox pattern for domain events alongside raw table CDC (needs a real run)

- **Evidence:** Outbox table migration; connector config with the outbox router; tests/test_outbox_consumer.py
- **Partial:** Outbox table only
- **Met:** Domain events routed to their own topics and consumed
- **Exceeded:** Consumer processing made effectively exactly-once

## Learning goals

- CDC vs batch extraction
- Outbox pattern and ordering guarantees
- Handling deletes, replays and schema evolution

## Milestones

### M1. Compose stack

Postgres with logical replication, Redpanda, Kafka Connect with Debezium, ClickHouse.

**Finished when:** docker-compose.yml starts every service, and results/runs/DATE-compose-up.log shows them all healthy.

### M2. First connector

Capture one table; watch the change events in Redpanda Console.

**Finished when:** connectors/*.json registers a connector, and results/cdc/DATE-events.log shows create, update and delete events for one table.

### M3. Sink

ClickHouse Kafka engine plus a materialized view into a ReplacingMergeTree table.

**Finished when:** results/cdc/DATE-compare.csv shows ClickHouse matching Postgres (counts and per-key values) after a scripted burst.

### M4. Failure drills

Add a column, restart connectors, delete rows, replay from an offset.

**Finished when:** results/cdc/DATE-drills.md records an added column, a connector restart, deletes and an offset replay, each with before and after counts.

### M5. Outbox

Write domain events to an outbox table in the same transaction and route them with Debezium's outbox transform.

**Finished when:** tests/test_outbox_consumer.py reads outbox events from their own topic, and results/cdc/ holds the routed events.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js cdc ../cdc-project
cd ../cdc-project && git init
```

1. Create a docker-compose.yml with these services (see the Debezium tutorial for full examples).

```
services:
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
    ports: ["8123:8123"]
```

2. Start it, create the orders table first (docker compose exec postgres psql -U postgres), then register the connector.

```
docker compose up -d
curl -X POST localhost:8083/connectors -H "Content-Type: application/json" -d '{
  "name": "shop",
  "config": {
    "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
    "plugin.name": "pgoutput",
    "database.hostname": "postgres", "database.port": "5432",
    "database.user": "postgres", "database.password": "pg", "database.dbname": "postgres",
    "topic.prefix": "shop", "table.include.list": "public.orders"
  }}'
```

3. Insert, update and delete rows, and watch events arrive.

```
docker compose exec redpanda rpk topic consume shop.public.orders -n 3
```

**Stretch:** Use the event-driven shop project as the source system.

## Done when

- **D1.** ClickHouse matches Postgres after a burst of inserts, updates and deletes _(needs a real run)_  
  _Evidence:_ results/cdc/ comparison after a scripted burst of inserts, updates and deletes
- **D2.** A column added in Postgres shows up downstream without manual fixes _(needs a real run)_  
  _Evidence:_ results/cdc/DATE-drills.md entry for the added column, with a ClickHouse query showing the new column filled
- **D3.** You can explain what happens to in-flight events when Connect restarts  
  _Evidence:_ README section on offsets and in-flight events, citing the restart entry in results/cdc/DATE-drills.md

## Pitfalls and misconceptions

- **Deletes never reach the sink.** Symptom in code: ReplacingMergeTree without an is_deleted column; deleted rows remain
- **FINAL on every query.** Symptom in code: Every ClickHouse query uses FINAL and gets slow
- **Updates without before-images.** Symptom in code: REPLICA IDENTITY left at default where old values are needed
- **Replication slot left behind.** Symptom in code: Slot not dropped after teardown; Postgres disk keeps growing
- **TOAST columns overwritten on update.** Symptom in code: Default replica identity, so unchanged large columns arrive as __debezium_unavailable_value and overwrite real values in ClickHouse

## Check your understanding

1. Why does CDC read the write-ahead log instead of polling tables?
2. What problem does the outbox pattern solve that raw table CDC doesn't?
3. When does ReplacingMergeTree actually remove duplicates?
4. What happens to events in flight when Kafka Connect restarts?

## Reading

### Start here

- [Debezium tutorial](https://debezium.io/documentation/reference/stable/tutorial.html): A guided first run. _Covers: M1, M2, first connector_
- [Transactional outbox pattern](https://microservices.io/patterns/data/transactional-outbox.html): Why and how. _Covers: M5, outbox pattern_
- [Turning the database inside-out (Martin Kleppmann)](https://martin.kleppmann.com/2015/03/04/turning-the-database-inside-out.html): The idea behind log-based integration. _Covers: M2, log-based integration_

### Go deeper

- [Designing Data-Intensive Applications](https://dataintensive.net): Chapters 5 and 11: replication and streams. _Covers: M4, replication, streams_

### Tools and docs

- [Debezium outbox event router](https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html): The outbox milestone. _Covers: M5, outbox routing_
- [ClickHouse Kafka table engine](https://clickhouse.com/docs/en/engines/table-engines/integrations/kafka): Reading topics into ClickHouse. _Covers: M3, Kafka engine_
- [ClickHouse ReplacingMergeTree](https://clickhouse.com/docs/en/engines/table-engines/mergetree-family/replacingmergetree): Keeping the latest version of each row. _Covers: M3, deduplication, deletes_
- [Debezium docs](https://debezium.io/documentation/): Connectors and transforms. _Covers: M2, M4, connector options_
- [Redpanda docs](https://docs.redpanda.com): Kafka-compatible broker, rpk and Schema Registry. _Covers: M1, broker, Schema Registry_
- [ClickHouse docs](https://clickhouse.com/docs): Kafka engine and ReplacingMergeTree. _Covers: M3, ClickHouse_

Learning path: Real-time systems (previous: shop, next: stream).

Repo conventions: see conventions.md.
