# Full observability stack with SLOs

- **id:** `otel` · **spec:** 1.2
- **Area:** Platform & ops · **Level:** Intermediate · **Time:** 2 weekends · **Cost:** $0
- **Technologies:** OpenTelemetry, Grafana, Prometheus, Loki, Tempo

Instrument the toy shop with traces, metrics and logs, then define SLOs and alert on burn rate, not on CPU.

## Why

Observability is how you understand systems you didn't write, and OpenTelemetry is now the standard way to produce traces, metrics and logs. SLOs turn that data into decisions about reliability.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. Traces across the toy-shop services with context propagated through HTTP and messages (needs a real run)

- **Evidence:** Instrumentation config per service; propagation in message headers; results/traces/DATE-checkout.json export
- **Partial:** HTTP spans only
- **Met:** One trace spans every service, including message hops
- **Exceeded:** Span links for batch consumers

### G2. Metrics and logs correlated with traces in Grafana (needs a real run)

- **Evidence:** Trace ids in log lines; exemplars or derived fields set in Grafana provisioning files; sample log lines with trace ids in results/traces/
- **Partial:** Separate signals, not linked
- **Met:** Logs and metrics link to traces
- **Exceeded:** Profiles linked too

### G3. Two or three SLOs per user journey with error budgets (needs a real run)

- **Evidence:** docs/slo.md with SLIs, objectives and windows; recording rules
- **Partial:** SLOs written but not measured
- **Met:** 2–3 SLOs per journey measured with error budgets
- **Exceeded:** Error-budget policy agreed and written

### G4. Multi-window burn-rate alerts instead of resource alerts (needs a real run)

- **Evidence:** Alert rules in the repo; results/runs/DATE-burn-alert.md from a load test
- **Partial:** Static threshold alerts
- **Met:** Multi-window burn-rate alerts that fired during a bad load test and stayed quiet through at least 1 hour of normal traffic
- **Exceeded:** Alerts routed with runbooks

## Learning goals

- Distributed tracing and context propagation
- SLIs, SLOs and error budgets
- Alert design that avoids noise

## Milestones

### M1. Backend

The all-in-one grafana/otel-lgtm image.

**Finished when:** docker-compose.yml runs the otel-lgtm backend, and results/runs/ shows a test span arriving.

### M2. Auto-instrument

Zero-code instrumentation for each service; see traces appear; put trace ids in log lines so logs and traces link.

**Finished when:** results/traces/ holds a trace from every service, and a sample log line carries its trace id.

### M3. Propagate

Carry trace context through NATS or Kafka message headers.

**Finished when:** results/traces/DATE-checkout.json shows one trace crossing a message hop.

### M4. SLOs

Define SLIs (checkout success, p95 latency) and objectives; build the dashboard.

**Finished when:** docs/slo.md and the recording rules are committed, and the dashboard JSON shows error budgets.

### M5. Alert

Burn-rate alerts; run a load test and watch the budget drain.

**Finished when:** Alert rules are in the repo, and results/runs/DATE-burn-alert.md shows the alert firing under load and staying quiet through 1 hour of normal traffic.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js otel ../otel-project
cd ../otel-project && git init
```

1. Run Grafana, Prometheus, Loki and Tempo with an OTLP endpoint in one container (Grafana at http://localhost:3000).

```
docker run -d --name lgtm -p 3000:3000 -p 4317:4317 -p 4318:4318 grafana/otel-lgtm
```

2. Auto-instrument a Python service. bootstrap -a install calls pip, which uv environments lack, so list the packages and add them with uv instead. The default Python exporter speaks gRPC, so use port 4317.

```
uv add opentelemetry-distro opentelemetry-exporter-otlp
uv run opentelemetry-bootstrap -a requirements > otel-reqs.txt && uv add -r otel-reqs.txt
OTEL_SERVICE_NAME=orders OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4317 \
  uv run opentelemetry-instrument python app.py
```

3. Send a few requests and find the trace in Grafana → Explore → Tempo.

4. Write SLOs down as text first: 'checkout succeeds for 99.5% of attempts over 28 days'.

**Stretch:** Add continuous profiling with Pyroscope.

## Done when

- **D1.** One trace shows a checkout across every service, including message hops _(needs a real run)_  
  _Evidence:_ results/traces/ checkout trace covering every service
- **D2.** A burn-rate alert fires during a bad load test and not during normal noise _(needs a real run)_  
  _Evidence:_ results/runs/ burn-rate alert record, and a quiet-period record of at least 1 hour
- **D3.** You can find the log lines for any slow trace in two clicks _(needs a real run)_  
  _Evidence:_ README walkthrough from a slow trace to its logs, using a trace id from results/traces/

## Pitfalls and misconceptions

- **Wrong exporter protocol.** Symptom in code: OTLP endpoint on port 4318 with the default gRPC exporter; no traces arrive
- **Broken context at message hops.** Symptom in code: Consumers start new traces because headers aren't injected or extracted
- **High-cardinality metric labels.** Symptom in code: User ids or order ids as metric labels
- **Alerting on causes.** Symptom in code: CPU and memory alerts with no SLO-based alerts

## Check your understanding

1. How does trace context travel across a message queue?
2. What makes a good SLI for a checkout journey?
3. Why use multiple windows for burn-rate alerts?
4. Why are high-cardinality labels a problem for metrics but fine for traces?

## Reading

### Start here

- [Service Level Objectives (Google SRE book)](https://sre.google/sre-book/service-level-objectives/): SLIs, SLOs and error budgets. _Covers: M4, SLIs and SLOs_
- [Alerting on SLOs (SRE workbook)](https://sre.google/workbook/alerting-on-slos/): Multi-window burn-rate alerts. _Covers: M5, burn-rate alerts_

### Go deeper

- [Observability Engineering (Majors, Fong-Jones, Miranda)](https://www.oreilly.com/library/view/observability-engineering/9781492076438/): Book: high-cardinality debugging. _Covers: M2, M4, observability practice_
- [OpenTelemetry demo](https://github.com/open-telemetry/opentelemetry-demo): A full instrumented microservice system to study. _Covers: M2, M3, reference system_

### Tools and docs

- [Python zero-code instrumentation](https://opentelemetry.io/docs/zero-code/python/): Auto-instrumentation and its settings. _Covers: M2, auto-instrumentation_
- [Messaging semantic conventions](https://opentelemetry.io/docs/specs/semconv/messaging/): Propagating context through NATS or Kafka. _Covers: M3, message propagation_
- [Prometheus](https://prometheus.io/docs/): Metrics and alert rules for burn rates. _Covers: M4, M5, metrics, alert rules_
- [Grafana Tempo](https://grafana.com/docs/tempo/latest/): Trace storage and TraceQL. _Covers: M2, traces_
- [Grafana Loki](https://grafana.com/docs/loki/latest/): Logs and LogQL. _Covers: M2, logs_
- [OpenTelemetry docs](https://opentelemetry.io/docs/): Concepts and per-language guides. _Covers: M2, concepts_
- [docker-otel-lgtm](https://github.com/grafana/docker-otel-lgtm): The all-in-one image. _Covers: M1, backend_
- [Grafana Pyroscope](https://grafana.com/docs/pyroscope/latest/): Continuous profiling (stretch). _Covers: profiling_

Learning path: Real-time systems (previous: stream, next: none).

Repo conventions: see conventions.md.
