// Project guides: software architecture and platform
window.G = window.G || {};
Object.assign(window.G, {

shop: {
 why: "Distributed systems are where architecture decisions bite. A small shop with four services and real events makes eventual consistency, idempotency and sagas concrete instead of theoretical.",
 goals: [
  "Four services (orders, payments, inventory, shipping), each with its own Postgres database",
  "Communication through events on NATS JetStream or Kafka, published with the transactional outbox",
  "A checkout saga with compensations when payment or stock fails",
  "Idempotent consumers that survive redelivery, and versioned event schemas"
 ],
 phases: [
  ["Two services", "Orders and payments with one event each way; get delivery and acknowledgement right."],
  ["Outbox", "Write events to an outbox table in the same transaction as the state change; a relay publishes them."],
  ["Saga", "Add inventory and shipping; implement checkout as a saga (choreography or orchestration) with compensations. Building the other style too and comparing them is the Exceeded level."],
  ["Failure", "Kill services mid-saga; replay events; prove consumers are idempotent."],
  ["Evolve", "Change an event's schema without breaking old consumers; document the events with AsyncAPI."]
 ],
 start: [
  ["Run NATS with JetStream enabled.", `docker run -d --name nats -p 4222:4222 -p 8222:8222 nats:latest -js -m 8222`],
  ["Start with one repo, a folder per service, and a compose file with a Postgres per service. Use whichever language you want to practise.", null],
  ["Make every consumer idempotent from day one with a processed-messages table.", `CREATE TABLE processed_messages (
  message_id uuid PRIMARY KEY,
  processed_at timestamptz NOT NULL DEFAULT now()
);
-- In the same transaction as the business change:
INSERT INTO processed_messages (message_id) VALUES ($1)
ON CONFLICT DO NOTHING;  -- 0 rows inserted means already handled: skip`],
  ["Write an ADR for choreography vs orchestration before building the saga.", null]
 ],
 read: {
  start: [
   ["Idempotent consumer pattern", "https://microservices.io/patterns/communication-style/idempotent-consumer.html", "Handling redelivery safely."],
   ["Saga pattern (microservices.io)", "https://microservices.io/patterns/data/saga.html", "Choreography vs orchestration."],
   ["Transactional outbox (microservices.io)", "https://microservices.io/patterns/data/transactional-outbox.html", "Reliable event publishing."]
  ],
  deep: [
   ["Building Microservices, 2nd ed. (Sam Newman)", "https://samnewman.io/books/building_microservices_2nd_edition/", "Book: boundaries, communication, sagas."],
   ["Enterprise Integration Patterns", "https://www.enterpriseintegrationpatterns.com", "The messaging pattern catalogue."],
   ["Sagas (Garcia-Molina and Salem, 1987)", "https://www.cs.cornell.edu/andru/cs711/2002fa/reading/sagas.pdf", "The original paper."]
  ],
  docs: [
   ["Docker Compose", "https://docs.docker.com/compose/", "Running the services together."],
   ["NATS JetStream", "https://docs.nats.io/nats-concepts/jetstream", "Streams, consumers, acknowledgements."],
   ["CloudEvents", "https://cloudevents.io", "Standard event envelope."],
   ["AsyncAPI", "https://www.asyncapi.com/docs", "Documenting event-driven APIs."]
  ]
 },
 done: ["Killing any service mid-checkout never leaves money taken without stock reserved", "Redelivering every event twice changes nothing", "An old consumer keeps working after an event schema change"]
},

monolith: {
 why: "Most systems should start as a monolith, but a well-structured one. Building module boundaries and enforcing them in tests, then extracting one service, teaches where boundaries belong and what extraction really costs.",
 goals: [
  "An app with 3–5 modules (for example catalog, ordering, billing, notifications) with explicit public interfaces",
  "Architecture tests that fail the build when a module reaches into another's internals",
  "C4 diagrams kept as code, and ADRs for key decisions",
  "One module extracted into a service using the strangler fig approach, with before and after measurements"
 ],
 phases: [
  ["Model the domain", "Event-storm on paper; pick bounded contexts; write ADR-0001."],
  ["Build modular", "One deployable; modules talk only through public interfaces or in-process events."],
  ["Enforce", "ArchUnit or Spring Modulith (JVM) or import-linter (Python) in CI."],
  ["Document", "C4 context and container diagrams in Structurizr DSL, versioned with the code."],
  ["Extract", "Move notifications to a service behind the same interface; measure latency and failure modes."]
 ],
 start: [
  ["Pick a stack. For Python, install import-linter; for Java, add Spring Modulith.", `uv add --dev import-linter`],
  ["Declare independence between modules in .importlinter.", `[importlinter]
root_package = shop

[importlinter:contract:modules]
name = Modules are independent
type = independence
modules =
    shop.catalog
    shop.ordering
    shop.billing`],
  ["Run it locally and in CI.", `uv run lint-imports`],
  ["Draw the architecture as code with Structurizr Lite (write workspace.dsl in the current folder).", `docker run -it --rm -p 8080:8080 -v "$PWD":/usr/local/structurizr structurizr/lite`]
 ],
 read: {
  start: [
   ["Bounded context (Martin Fowler)", "https://martinfowler.com/bliki/BoundedContext.html", "How to draw module boundaries."],
   ["EventStorming", "https://www.eventstorming.com", "The domain-modelling workshop in milestone 1."],
   ["MonolithFirst (Martin Fowler)", "https://martinfowler.com/bliki/MonolithFirst.html", "Why to start with a monolith."],
   ["Deconstructing the monolith (Shopify Engineering)", "https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity", "A modular monolith at scale."],
   ["The C4 model", "https://c4model.com", "Diagrams at four levels of zoom."]
  ],
  deep: [
   ["Building Evolutionary Architectures, 2nd ed.", "https://www.oreilly.com/library/view/building-evolutionary-architectures/9781492097532/", "Fitness functions."],
   ["Strangler fig application (Martin Fowler)", "https://martinfowler.com/bliki/StranglerFigApplication.html", "Incremental extraction."],
   ["Architecture decision records", "https://adr.github.io", "Templates and tools."]
  ],
  docs: [
   ["import-linter", "https://import-linter.readthedocs.io", "Python module contracts."],
   ["ArchUnit", "https://www.archunit.org", "Java architecture tests."],
   ["Spring Modulith", "https://spring.io/projects/spring-modulith", "Modules in Spring Boot."],
   ["Structurizr", "https://docs.structurizr.com", "C4 diagrams as code."]
  ]
 },
 done: ["A forbidden import fails CI", "Diagrams are generated from code in the repo", "You can say, with numbers, what extraction cost and what it bought"]
},

temporal: {
 why: "Long-running processes with retries, timeouts and compensation are usually built from queues, cron jobs and status columns, and they break in subtle ways. Durable execution makes that logic plain code, and learning it changes how you design workflows.",
 goals: [
  "An order-fulfilment (or data backfill) workflow with 4–6 activities",
  "Retries, timeouts and a compensation path when a step fails permanently",
  "Signals and queries to interact with running workflows, and a timer that waits days",
  "Safe deployment of a changed workflow while old runs are in flight"
 ],
 phases: [
  ["Hello workflow", "Dev server, one workflow, one activity, a worker."],
  ["Real flow", "Reserve stock, charge card, ship, notify. Each step is an activity with a retry policy. Kill the worker mid-run, restart it and watch the order finish."],
  ["Compensation", "Refund and release stock when shipping fails."],
  ["Interaction", "Signal to cancel, query for status, a timer for 'ship within 3 days'."],
  ["Versioning", "Change the workflow with runs in progress; use versioning or patching."]
 ],
 start: [
  ["Install the Temporal CLI (brew install temporal, or the script below, which puts it in ~/.temporalio/bin) and run the dev server. The web UI is at http://localhost:8233.", `curl -sSf https://temporal.download/cli.sh | sh
export PATH="$HOME/.temporalio/bin:$PATH"
temporal server start-dev`],
  ["Install the Python SDK (or Go, Java, TypeScript, .NET).", `uv init fulfilment && cd fulfilment
uv add temporalio`],
  ["Start from the official samples.", `git clone https://github.com/temporalio/samples-python.git`],
  ["Write the workflow as ordinary code and keep all I/O in activities (reserve_stock and friends are @activity.defn functions you write).", `from datetime import timedelta
from temporalio import workflow
from temporalio.exceptions import ActivityError

@workflow.defn
class Fulfil:
    @workflow.run
    async def run(self, order_id: str) -> str:
        opts = dict(start_to_close_timeout=timedelta(seconds=30))
        await workflow.execute_activity(reserve_stock, order_id, **opts)
        try:
            await workflow.execute_activity(charge_card, order_id, **opts)
        except ActivityError:
            await workflow.execute_activity(release_stock, order_id, **opts)
            raise
        return "done"`]
 ],
 read: {
  start: [
   ["Temporal documentation", "https://docs.temporal.io", "Concepts: workflows, activities, workers."],
   ["Temporal courses", "https://learn.temporal.io", "Free self-paced courses."]
  ],
  deep: [
   ["Sagas (Garcia-Molina and Salem, 1987)", "https://www.cs.cornell.edu/andru/cs711/2002fa/reading/sagas.pdf", "Compensating transactions."]
  ],
  docs: [
   ["Temporal Python SDK guide", "https://docs.temporal.io/develop/python", "Signals, queries, timers and versioning."],
   ["Python samples", "https://github.com/temporalio/samples-python", "Working examples to copy."],
   ["Temporal CLI", "https://docs.temporal.io/cli", "Dev server and workflow commands."]
  ]
 },
 done: ["Killing the worker mid-workflow and restarting finishes the order", "A permanent failure triggers compensation every time", "You deployed a workflow change without breaking runs in flight"]
},

tenant: {
 why: "Multi-tenancy decisions (isolation model, auth, limits) are expensive to change later and come up in almost every B2B system. Building a skeleton properly teaches security boundaries you can reuse.",
 goals: [
  "Tenant isolation enforced in the database with Postgres row-level security",
  "Single sign-on through OIDC with Keycloak or Zitadel, with tenant and roles in the token",
  "Fine-grained permissions with OpenFGA (relationship-based access)",
  "Per-tenant rate limits and a usage meter"
 ],
 phases: [
  ["Choose a model", "ADR comparing shared tables, schema per tenant and database per tenant; start with shared tables plus RLS."],
  ["RLS", "Every query runs as a non-owner role with app.tenant_id set per request; test that cross-tenant reads return nothing."],
  ["Auth", "OIDC login; map the token's tenant and roles into the request context."],
  ["Authorization", "OpenFGA model for projects, members and viewers."],
  ["Limits and metering", "Token-bucket limits per tenant in Redis; count usage per tenant per day."]
 ],
 start: [
  ["Enable row-level security on tenant tables. Use a role that is neither superuser nor table owner, because those bypass RLS by default.", `CREATE TABLE projects (id uuid PRIMARY KEY, tenant_id uuid NOT NULL, name text);
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON projects
  USING (tenant_id = current_setting('app.tenant_id', true)::uuid);  -- unset tenant: no rows, not an error
ALTER TABLE projects FORCE ROW LEVEL SECURITY;  -- applies to the table owner too
CREATE ROLE app LOGIN PASSWORD 'app';
GRANT SELECT, INSERT, UPDATE, DELETE ON projects TO app;`],
  ["Set the tenant for each request inside its transaction.", `BEGIN;
SELECT set_config('app.tenant_id', '7f0c...', true);
SELECT * FROM projects;  -- only this tenant's rows
COMMIT;`],
  ["Run Keycloak for login.", `docker run -d -p 8080:8080 -e KC_BOOTSTRAP_ADMIN_USERNAME=admin \\
  -e KC_BOOTSTRAP_ADMIN_PASSWORD=admin quay.io/keycloak/keycloak:latest start-dev`],
  ["Run OpenFGA on other ports and write your first authorization model in its playground.", `docker run -d -p 8081:8080 -p 3001:3000 openfga/openfga run`],
  ["Write a test that logs in as tenant A and tries to read tenant B's data through every endpoint.", null]
 ],
 read: {
  start: [
   ["SaaS tenant isolation strategies (AWS whitepaper)", "https://docs.aws.amazon.com/whitepapers/latest/saas-tenant-isolation-strategies/saas-tenant-isolation-strategies.html", "Silo, pool and bridge models."],
   ["Row security policies (Postgres docs)", "https://www.postgresql.org/docs/current/ddl-rowsecurity.html", "RLS details and pitfalls."]
  ],
  deep: [
   ["Zanzibar: Google's authorization system", "https://research.google/pubs/zanzibar-googles-consistent-global-authorization-system/", "The model behind OpenFGA."],
   ["OAuth 2.0 Simplified", "https://www.oauth.com", "Flows, tokens and PKCE."]
  ],
  docs: [
   ["Zitadel", "https://zitadel.com/docs", "Alternative identity provider."],
   ["Scaling your API with rate limiters (Stripe)", "https://stripe.com/blog/rate-limiters", "Token buckets and load shedding per tenant."],
   ["Keycloak", "https://www.keycloak.org/documentation", "Realms, clients, token mappers."],
   ["OpenFGA", "https://openfga.dev/docs", "Modelling and checks."]
  ]
 },
 done: ["A cross-tenant test suite passes against every endpoint", "Removing a user's relationship in OpenFGA removes their access immediately", "One noisy tenant can't slow down the others"]
},

local: {
 why: "Local-first apps work offline and sync without conflicts, and CRDTs are behind collaborative tools like Figma-style editors. Building one teaches a different way of thinking about state, consistency and servers.",
 goals: [
  "A notes or task app that works fully offline in the browser",
  "Real-time sync between two devices through a sync server, with conflict-free merges",
  "Edit history and undo built on the CRDT document",
  "A comparison of a document CRDT (Automerge or Yjs) with Postgres-backed sync (ElectricSQL or PowerSync)"
 ],
 phases: [
  ["Read first", "The Ink & Switch essay; play with concurrent edits in two browser tabs."],
  ["Single device", "React app storing an Automerge document in IndexedDB."],
  ["Sync", "Connect to a sync server; edit offline in two tabs, reconnect, inspect the merge."],
  ["History", "Show the change history and restore old versions."],
  ["Compare", "Rebuild the core with ElectricSQL or PowerSync over Postgres; write up the trade-offs."]
 ],
 start: [
  ["Create a React app and add Automerge Repo. Pin the 2.5 line: npm's latest tag currently points at an alpha.", `npm create vite@latest notes -- --template react-ts
cd notes
npm install @automerge/automerge @automerge/automerge-repo@^2.5 @automerge/automerge-repo-react-hooks@^2.5 \\
  @automerge/automerge-repo-storage-indexeddb@^2.5 @automerge/automerge-repo-network-websocket@^2.5`],
  ["Follow the Automerge tutorial to create a Repo with IndexedDB storage and a WebSocket adapter. For development you can sync through Automerge's public server at wss://sync.automerge.org, then run your own later.", null],
  ["Open the app in two browsers, go offline in one (DevTools → Network → Offline), edit both, reconnect.", null]
 ],
 read: {
  start: [
   ["Local-first software (Ink & Switch)", "https://www.inkandswitch.com/local-first/", "The essay that defined the idea."],
   ["CRDT resources", "https://crdt.tech", "Papers, talks and implementations."]
  ],
  deep: [
   ["CRDTs: the hard parts (Martin Kleppmann)", "https://martin.kleppmann.com/2020/07/06/crdt-hard-parts-hydra.html", "Talk on the edge cases of real CRDTs."],
   ["Local-First Web", "https://localfirstweb.dev", "Community list of tools and talks."]
  ],
  docs: [
   ["Automerge", "https://automerge.org", "Docs and tutorial."],
   ["Yjs", "https://docs.yjs.dev", "Alternative CRDT library."],
   ["ElectricSQL", "https://electric-sql.com/docs", "Postgres sync engine."],
   ["PowerSync", "https://docs.powersync.com", "Postgres to SQLite sync."]
  ]
 },
 done: ["The app opens and works with the network off", "Concurrent offline edits merge without losing either", "You can explain when you would pick a CRDT over server-authoritative sync"]
},

k8s: {
 why: "GitOps (desired state in Git, reconciled automatically) is how most teams run Kubernetes now. Running your own small platform gives you a place to deploy every other project and teaches the operating model.",
 goals: [
  "A local cluster (kind or k3d) or a single-node k3s on a cheap VPS",
  "Argo CD deploying everything from a Git repo, including Argo CD itself",
  "TLS with cert-manager and secrets in Git with Sealed Secrets",
  "A golden-path template that turns a new repo into a running app with one pull request"
 ],
 phases: [
  ["Cluster", "kind locally; optionally k3s on a VPS later."],
  ["Argo CD", "Install, then the app-of-apps pattern pointing at your platform repo."],
  ["Platform pieces", "Gateway API with a controller such as Envoy Gateway or Traefik (ingress-nginx has been retired), cert-manager, Sealed Secrets, metrics-server, all via Argo CD."],
  ["Apps", "Deploy two of your other projects with Helm or Kustomize (a sample app such as podinfo stands in if none is ready)."],
  ["Golden path", "A template chart and a short doc; preview environments per pull request as a stretch."]
 ],
 start: [
  ["Create a cluster.", `kind create cluster --name lab`],
  ["Install Argo CD.", `kubectl create namespace argocd
kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml`],
  ["Get the admin password and open the UI at https://localhost:8080.", `kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath="{.data.password}" | base64 -d; echo
kubectl port-forward svc/argocd-server -n argocd 8080:443`],
  ["Create a platform Git repo with an apps/ folder and one Application manifest pointing at it (app of apps).", null]
 ],
 read: {
  start: [
   ["OpenGitOps principles", "https://opengitops.dev", "The four principles, briefly."],
   ["Argo CD docs", "https://argo-cd.readthedocs.io", "Getting started and app-of-apps."]
  ],
  deep: [
   ["Kubernetes The Hard Way", "https://github.com/kelseyhightower/kubernetes-the-hard-way", "Build a cluster by hand to see the parts."],
   ["CNCF platforms white paper", "https://tag-app-delivery.cncf.io/whitepapers/platforms/", "What a platform is for."]
  ],
  docs: [
   ["Helm", "https://helm.sh/docs/", "Packaging apps for the cluster."],
   ["Gateway API", "https://gateway-api.sigs.k8s.io", "The successor to Ingress."],
   ["Argo CD cluster bootstrapping (app of apps)", "https://argo-cd.readthedocs.io/en/stable/operator-manual/cluster-bootstrapping/", "The app-of-apps pattern."],
   ["Argo CD pull request generator", "https://argo-cd.readthedocs.io/en/stable/operator-manual/applicationset/Generators-Pull-Request/", "Preview environments per PR."],
   ["kind", "https://kind.sigs.k8s.io", "Kubernetes in Docker."],
   ["k3s", "https://docs.k3s.io", "Lightweight Kubernetes for a VPS."],
   ["cert-manager", "https://cert-manager.io/docs/", "Certificates."],
   ["Sealed Secrets", "https://github.com/bitnami-labs/sealed-secrets", "Encrypted secrets in Git."]
  ]
 },
 done: ["Deleting the cluster and re-bootstrapping restores everything from Git", "No plain-text secrets in the repo", "A new app goes live with one pull request"]
},

otel: {
 why: "Observability is how you understand systems you didn't write, and OpenTelemetry is now the standard way to produce traces, metrics and logs. SLOs turn that data into decisions about reliability.",
 goals: [
  "Traces across the toy-shop services with context propagated through HTTP and messages",
  "Metrics and logs correlated with traces in Grafana",
  "Two or three SLOs per user journey with error budgets",
  "Multi-window burn-rate alerts instead of resource alerts"
 ],
 phases: [
  ["Backend", "The all-in-one grafana/otel-lgtm image."],
  ["Auto-instrument", "Zero-code instrumentation for each service; see traces appear; put trace ids in log lines so logs and traces link."],
  ["Propagate", "Carry trace context through NATS or Kafka message headers."],
  ["SLOs", "Define SLIs (checkout success, p95 latency) and objectives; build the dashboard."],
  ["Alert", "Burn-rate alerts; run a load test and watch the budget drain."]
 ],
 start: [
  ["Run Grafana, Prometheus, Loki and Tempo with an OTLP endpoint in one container (Grafana at http://localhost:3000).", `docker run -d --name lgtm -p 3000:3000 -p 4317:4317 -p 4318:4318 grafana/otel-lgtm`],
  ["Auto-instrument a Python service. bootstrap -a install calls pip, which uv environments lack, so list the packages and add them with uv instead. The default Python exporter speaks gRPC, so use port 4317.", `uv add opentelemetry-distro opentelemetry-exporter-otlp
uv run opentelemetry-bootstrap -a requirements > otel-reqs.txt && uv add -r otel-reqs.txt
OTEL_SERVICE_NAME=orders OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4317 \\
  uv run opentelemetry-instrument python app.py`],
  ["Send a few requests and find the trace in Grafana → Explore → Tempo.", null],
  ["Write SLOs down as text first: 'checkout succeeds for 99.5% of attempts over 28 days'.", null]
 ],
 read: {
  start: [
   ["Service Level Objectives (Google SRE book)", "https://sre.google/sre-book/service-level-objectives/", "SLIs, SLOs and error budgets."],
   ["Alerting on SLOs (SRE workbook)", "https://sre.google/workbook/alerting-on-slos/", "Multi-window burn-rate alerts."]
  ],
  deep: [
   ["Observability Engineering (Majors, Fong-Jones, Miranda)", "https://www.oreilly.com/library/view/observability-engineering/9781492076438/", "Book: high-cardinality debugging."],
   ["OpenTelemetry demo", "https://github.com/open-telemetry/opentelemetry-demo", "A full instrumented microservice system to study."]
  ],
  docs: [
   ["Python zero-code instrumentation", "https://opentelemetry.io/docs/zero-code/python/", "Auto-instrumentation and its settings."],
   ["Messaging semantic conventions", "https://opentelemetry.io/docs/specs/semconv/messaging/", "Propagating context through NATS or Kafka."],
   ["Prometheus", "https://prometheus.io/docs/", "Metrics and alert rules for burn rates."],
   ["Grafana Tempo", "https://grafana.com/docs/tempo/latest/", "Trace storage and TraceQL."],
   ["Grafana Loki", "https://grafana.com/docs/loki/latest/", "Logs and LogQL."],
   ["OpenTelemetry docs", "https://opentelemetry.io/docs/", "Concepts and per-language guides."],
   ["docker-otel-lgtm", "https://github.com/grafana/docker-otel-lgtm", "The all-in-one image."],
   ["Grafana Pyroscope", "https://grafana.com/docs/pyroscope/latest/", "Continuous profiling (stretch)."]
  ]
 },
 done: ["One trace shows a checkout across every service, including message hops", "A burn-rate alert fires during a bad load test and not during normal noise", "You can find the log lines for any slow trace in two clicks"]
},

chaos: {
 why: "Resilience patterns are easy to name and hard to get right. Load and fault injection show which timeouts, retries and circuit breakers actually help, and which make things worse.",
 goals: [
  "A k6 load profile for the main user journey, with thresholds",
  "Find the throughput where latency or errors break your SLO",
  "Inject latency, errors and outages with Toxiproxy (Docker) or Chaos Mesh (Kubernetes)",
  "Add timeouts, retries with jitter, circuit breakers and backpressure, and show the before and after"
 ],
 phases: [
  ["Baseline load", "Ramp test with k6; record the latency curve and breaking point."],
  ["Inject faults", "Put Toxiproxy between services and their dependencies; add latency and resets."],
  ["Observe", "Use the observability stack to see how failures spread."],
  ["Fix", "Timeouts on every call, bounded retries with jitter, circuit breakers, load shedding."],
  ["Game day", "Script a scenario, run it, write a short post-incident review."]
 ],
 start: [
  ["Write a k6 script with stages and thresholds.", `import http from 'k6/http';
import { check } from 'k6';

export const options = {
  stages: [{ duration: '1m', target: 50 }, { duration: '3m', target: 200 }, { duration: '1m', target: 0 }],
  thresholds: { http_req_failed: ['rate<0.01'], http_req_duration: ['p(95)<500'] },
};

export default function () {
  const r = http.post('http://localhost:8000/checkout', JSON.stringify({ sku: 'A1', qty: 1 }),
                      { headers: { 'Content-Type': 'application/json' } });
  check(r, { 'status 200': (res) => res.status === 200 });
}`],
  ["Run it.", `k6 run load.js`],
  ["Put Toxiproxy in front of a dependency and add 500 ms of latency. Install toxiproxy-cli on your machine (brew install toxiproxy, or the release binary). --net host only works on Linux; on macOS run the toxiproxy-server binary directly.", `docker run -d --name toxiproxy --net host ghcr.io/shopify/toxiproxy
toxiproxy-cli create -l localhost:25432 -u localhost:5432 payments_db
toxiproxy-cli toxic add -t latency -a latency=500 payments_db`],
  ["Point the service at port 25432, re-run the load test and compare.", null]
 ],
 read: {
  start: [
   ["Circuit breaker (Martin Fowler)", "https://martinfowler.com/bliki/CircuitBreaker.html", "The pattern explained."],
   ["Using load shedding to avoid overload (AWS Builders' Library)", "https://aws.amazon.com/builders-library/using-load-shedding-to-avoid-overload/", "Backpressure and shedding."],
   ["Postmortem culture (Google SRE book)", "https://sre.google/sre-book/postmortem-culture/", "For the game-day write-up."],
   ["Timeouts, retries and backoff with jitter (AWS Builders' Library)", "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/", "The best short read on retries."],
   ["Principles of Chaos Engineering", "https://principlesofchaos.org", "One page of principles."]
  ],
  deep: [
   ["Release It!, 2nd ed. (Michael Nygard)", "https://pragprog.com/titles/mnee2/release-it-second-edition/", "Stability patterns and anti-patterns."]
  ],
  docs: [
   ["Polly", "https://www.pollydocs.org", "Resilience library for .NET."],
   ["Grafana k6", "https://grafana.com/docs/k6/latest/", "Scripting and thresholds."],
   ["Toxiproxy", "https://github.com/Shopify/toxiproxy", "TCP fault injection."],
   ["Chaos Mesh", "https://chaos-mesh.org/docs/", "Kubernetes fault injection."],
   ["Resilience4j", "https://resilience4j.readme.io", "JVM resilience library."]
  ]
 },
 done: ["You know your system's breaking point and the first thing that breaks", "A slow dependency no longer takes down the whole checkout", "You have one written post-incident review"]
},

iac: {
 why: "Deploying to a real cloud with infrastructure as code, keyless CI and budget guardrails is a baseline skill, and doing it on a tight budget teaches cost awareness that many engineers lack.",
 goals: [
  "A budget alert (and ideally an action) set up before anything else",
  "One finished project deployed to a serverless container platform with OpenTofu or Terraform",
  "Separate dev and prod environments from the same modules, with remote state",
  "GitHub Actions deploying through OIDC, with no long-lived cloud keys"
 ],
 phases: [
  ["Guardrails", "Account setup, MFA, a $20 budget with alerts at 50%, 80% and 100%."],
  ["First apply", "A container service plus registry in one module; deploy by hand."],
  ["Environments", "Remote state, dev and prod variable files, outputs."],
  ["CI/CD", "OIDC trust between GitHub and the cloud; plan on pull request, apply on merge."],
  ["Policy", "Checkov or OPA checks on every plan; tear-down command documented."]
 ],
 start: [
  ["Create the budget alert first, in your cloud console's billing section.", null],
  ["Install OpenTofu and initialise a project.", `brew install opentofu   # or see opentofu.org/docs/intro/install
mkdir infra && cd infra && tofu init`],
  ["Describe the service. Example for Google Cloud Run (Lambda or App Runner on AWS work too).", `resource "google_cloud_run_v2_service" "app" {
  name     = "rag-notes"
  location = "europe-west1"
  deletion_protection = false  # otherwise tofu destroy refuses
  template {
    containers { image = var.image }
    scaling { max_instance_count = 2 }
  }
}`],
  ["Plan, apply and check cost the next day.", `tofu plan -out plan.bin
tofu apply plan.bin`],
  ["Replace any access keys in CI with GitHub's OIDC provider before the first automated deploy (on Google Cloud: Workload Identity Federation through google-github-actions/auth).", null]
 ],
 read: {
  start: [
   ["OpenTofu docs", "https://opentofu.org/docs/", "Language, state and modules."],
   ["Terraform tutorials", "https://developer.hashicorp.com/terraform/tutorials", "Hands-on tutorials that apply to OpenTofu too."]
  ],
  deep: [
   ["Security hardening with OpenID Connect (GitHub)", "https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/about-security-hardening-with-openid-connect", "Keyless deploys from Actions."]
  ],
  docs: [
   ["google_cloud_run_v2_service resource", "https://registry.terraform.io/providers/hashicorp/google/latest/docs/resources/cloud_run_v2_service", "Arguments used in the example."],
   ["Google Cloud budgets", "https://cloud.google.com/billing/docs/how-to/budgets", "Budget alerts if you deploy to GCP."],
   ["google-github-actions/auth", "https://github.com/google-github-actions/auth", "Keyless deploys from Actions to GCP."],
   ["Conftest (OPA)", "https://www.conftest.dev", "Policy checks on plans."],
   ["AWS Budgets", "https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html", "Budgets and alerts."],
   ["Google Cloud Run", "https://cloud.google.com/run/docs", "Serverless containers."],
   ["AWS Free Tier", "https://aws.amazon.com/free/", "What's free and for how long."],
   ["Checkov", "https://www.checkov.io", "Policy checks for IaC."]
  ]
 },
 done: ["The monthly bill is predictable and under your budget", "Merging to main deploys with no stored cloud keys", "tofu destroy removes everything cleanly"]
}

});
