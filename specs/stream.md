# Live dashboard from a public firehose

- **id:** `stream` · **spec:** 1.2
- **Area:** Streaming · **Level:** Intermediate · **Time:** 2–3 weekends · **Cost:** $0
- **Technologies:** Redpanda, Flink SQL, RisingWave, Bytewax, Grafana

Consume the Wikimedia edit stream or Bluesky Jetstream and compute rolling trends, spikes and top-N in real time.

## Why

Stream processing asks different questions from batch: when is a window complete, what about late data, where does state live? A live public firehose gives you real volume and real disorder for free.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. Ingest the Wikimedia recent-changes stream or Bluesky Jetstream into Redpanda (needs a real run)

- **Evidence:** producer/ code; topic config; results/stream/DATE-ingest.log with event rates
- **Partial:** Runs briefly by hand
- **Met:** Runs continuously with reconnects and a User-Agent set
- **Exceeded:** Both Wikimedia and Jetstream ingested

### G2. Compute tumbling and sliding window aggregates (edits per wiki per minute, trending hashtags) (needs a real run)

- **Evidence:** sql/ or code for the views; results/stream/DATE-windows.csv sample output
- **Partial:** One window type
- **Met:** Tumbling and sliding (hop) windows both produce output
- **Exceeded:** Session windows or top-N too

### G3. Handle late and out-of-order events with watermarks (needs a real run)

- **Evidence:** Watermark config; results/stream/DATE-lateness.csv with the share of late events
- **Partial:** Event time used, but lateness not measured
- **Met:** Watermarks configured, and late events counted where they're still visible (in the producer, or a second source without a watermark), since the engine may drop events behind the watermark
- **Exceeded:** Late events routed to a side output and reconciled

### G4. Show results live in Grafana and alert on spikes (needs a real run)

- **Evidence:** Grafana dashboard JSON in grafana/; alert rule; results/stream/ alert notification log
- **Partial:** Dashboard without alerts
- **Met:** Live dashboard and a spike alert that fired
- **Exceeded:** Alert thresholds derived from history rather than guessed

## Learning goals

- Windows, watermarks and late events
- Stateful processing and checkpoints
- Streaming SQL vs code-first processing

## Milestones

### M1. Producer

A small Python service reading the SSE or WebSocket stream and writing JSON to a topic.

**Finished when:** producer/ runs continuously with reconnects, and results/stream/DATE-ingest.log shows event rates over 30+ minutes.

### M2. Streaming SQL

RisingWave (or Flink SQL) source over the topic and materialized views for windows.

**Finished when:** sql/ defines the windowed views, and results/stream/DATE-windows.csv holds tumbling and hop output.

### M3. Time

Use event time with watermarks; measure how many events arrive late.

**Finished when:** results/stream/DATE-lateness.csv gives the share of late events, with the watermark setting in sql/.

### M4. Serve

Grafana reading the views; a spike alert.

**Finished when:** grafana/ holds the dashboard JSON and alert rule, and results/stream/ holds a fired alert.

### M5. Persist (stretch)

Sink aggregates to Iceberg in the lakehouse project.

**Finished when:** (Stretch) results/stream/ shows aggregates landing in an Iceberg table in the lakehouse project.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js stream ../stream-project
cd ../stream-project && git init
```

1. Peek at the raw stream. Wikimedia asks clients to send a descriptive User-Agent; do the same in your producer.

```
curl -s -A "my-stream-lab/0.1 (personal project)" https://stream.wikimedia.org/v2/stream/recentchange | head -n 20
```

2. Run Redpanda and RisingWave.

```
docker run -d --name rp -p 9092:9092 --add-host=host.docker.internal:host-gateway \
  docker.redpanda.com/redpandadata/redpanda:latest \
  redpanda start --mode dev-container --kafka-addr 0.0.0.0:9092 --advertise-kafka-addr host.docker.internal:9092
docker run -d --name rw -p 4566:4566 --add-host=host.docker.internal:host-gateway \
  risingwavelabs/risingwave:latest single_node
```

3. Write a producer that forwards each event to a 'wiki' topic as JSON with wiki, type and ts (copied from meta.dt), using httpx-sse plus confluent-kafka. On Linux, add 127.0.0.1 host.docker.internal to /etc/hosts so the producer can reach the advertised address.

4. Create a source and a windowed view in RisingWave (connect with psql -h localhost -p 4566 -d dev -U root).

```
CREATE SOURCE wiki (wiki varchar, type varchar, ts timestamptz)
WITH (connector='kafka', topic='wiki', properties.bootstrap.server='host.docker.internal:9092')
FORMAT PLAIN ENCODE JSON;

CREATE MATERIALIZED VIEW edits_per_min AS
SELECT wiki, window_start, count(*) AS edits
FROM TUMBLE(wiki, ts, INTERVAL '1 minute')
GROUP BY wiki, window_start;
```

**Stretch:** Add anomaly alerts and write aggregates to the lakehouse as Iceberg.

## Done when

- **D1.** Dashboards update within seconds of real edits _(needs a real run)_  
  _Evidence:_ results/runs/ log measuring time from event to display, with p95 under 10 seconds
- **D2.** You know what share of events arrive late and how your windows handle them _(needs a real run)_  
  _Evidence:_ results/stream/ lateness file and README explanation
- **D3.** Restarting the engine doesn't lose or double-count windows _(needs a real run)_  
  _Evidence:_ results/runs/DATE-restart.md comparing window counts before and after an engine restart

## Pitfalls and misconceptions

- **Processing time instead of event time.** Symptom in code: Windows keyed on arrival time or now(); results shift when replayed
- **No reconnect logic.** Symptom in code: The producer dies on the first network blip and leaves a gap
- **Unbounded state.** Symptom in code: Group-by over all time without windows; memory keeps growing
- **Alerts tuned on a quiet hour.** Symptom in code: Fixed thresholds that fire all day or never

## Check your understanding

1. What does a watermark promise, and what happens to events after it passes?
2. When would you use a sliding window instead of a tumbling one?
3. Why can replaying a stream give different results with processing-time windows?
4. How does a streaming engine avoid double-counting after a restart?

## Reading

### Start here

- [Streaming 101 (Tyler Akidau)](https://www.oreilly.com/radar/the-world-beyond-batch-streaming-101/): Event time, windows and watermarks explained. _Covers: M2, M3, event time, windows_
- [Streaming 102](https://www.oreilly.com/radar/the-world-beyond-batch-streaming-102/): Triggers and accumulation. _Covers: M3, triggers, watermarks_

### Go deeper

- [The Dataflow Model (VLDB 2015)](https://www.vldb.org/pvldb/vol8/p1792-Akidau.pdf): The paper behind Beam and modern streaming. _Covers: M3, Dataflow model_

### Tools and docs

- [Redpanda docs](https://docs.redpanda.com): Broker and rpk CLI. _Covers: M1, broker_
- [Grafana PostgreSQL data source](https://grafana.com/docs/grafana/latest/datasources/postgres/): Grafana reads RisingWave through the Postgres protocol. _Covers: M4, dashboards_
- [Wikimedia EventStreams](https://stream.wikimedia.org/?doc): Stream list and schema. _Covers: M1, source stream_
- [Bluesky Jetstream](https://github.com/bluesky-social/jetstream): Lightweight JSON firehose. _Covers: M1, source stream_
- [RisingWave](https://docs.risingwave.com): Streaming database with Postgres wire protocol. _Covers: M2, M3, streaming SQL_
- [Flink SQL](https://nightlies.apache.org/flink/flink-docs-stable/docs/dev/table/sql/overview/): Alternative engine. _Covers: M2, alternative engine_
- [Bytewax](https://github.com/bytewax/bytewax): Python-native alternative. _Covers: M2, Python alternative_

Learning path: Real-time systems (previous: cdc, next: otel).

Repo conventions: see conventions.md.
