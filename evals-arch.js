// Evaluation data: software architecture and platform. Same shape as evals-ai.js.
window.E = window.E || {};
Object.assign(window.E, {

shop: {
 g: [
  ["services/ folder per service; docker-compose.yml with one database per service; tests per service", "Shared database", "Four services, each owning its own database", "Each service deployable and versioned independently"],
  ["Outbox table and relay per service; tests/ proving publish happens only after commit", "Events published directly after the database write", "Every event goes through the outbox, tested by a crash between commit and publish", "Relay with ordering per aggregate and metrics"],
  ["Saga code; tests for payment failure and stock failure; docs/adr comparing choreography and orchestration", "Happy path only", "Both failure paths compensate correctly, tested", "Both saga styles built and compared"],
  ["processed_messages table; redelivery test; event schema versions in schemas/", "Idempotency in some consumers", "Every consumer idempotent and a v2 event consumed by an old consumer", "Schema compatibility checked in CI"]
 ],
 d: [
  "results/runs/DATE-kill-drill.md: each service killed mid-checkout, final balances and stock checked",
  "tests/test_redelivery.py replaying every event twice",
  "tests/test_schema_compat.py with an old consumer reading the new event version"
 ],
 m: [
  "tests/ show orders and payments exchanging one event each way, with acknowledgements.",
  "tests/test_outbox.py crashes the service between commit and publish, and the event is still published exactly once.",
  "tests/ cover payment failure and stock failure, each compensating correctly.",
  "results/runs/DATE-kill-drill.md records each service killed mid-saga, with final balances and stock checked.",
  "schemas/ holds v1 and v2 of an event and an AsyncAPI document, and tests/test_schema_compat.py has an old consumer reading v2."
 ],
 r: ["D1"],
 t: {
  "https://microservices.io/patterns/communication-style/idempotent-consumer.html": ["M4", "idempotency"],
  "https://microservices.io/patterns/data/saga.html": ["M3", "sagas"],
  "https://microservices.io/patterns/data/transactional-outbox.html": ["M2", "outbox"],
  "https://samnewman.io/books/building_microservices_2nd_edition/": ["M1", "M3", "service boundaries"],
  "https://www.enterpriseintegrationpatterns.com": ["M1", "messaging patterns"],
  "https://www.cs.cornell.edu/andru/cs711/2002fa/reading/sagas.pdf": ["M3", "compensation"],
  "https://docs.docker.com/compose/": ["M1", "local stack"],
  "https://docs.nats.io/nats-concepts/jetstream": ["M1", "M4", "delivery and acks"],
  "https://cloudevents.io": ["M5", "event envelope"],
  "https://www.asyncapi.com/docs": ["M5", "event documentation"]
 },
 p: [
  ["Dual writes", "Database commit followed by a direct publish call with no outbox"],
  ["Non-idempotent consumers", "Handlers that increment or charge without checking a message id"],
  ["Distributed monolith", "Services calling each other synchronously in a chain for checkout"],
  ["Breaking event changes", "Renamed or removed event fields with no version bump"]
 ],
 q: [
  "What failure does the outbox pattern prevent?",
  "When would you choose orchestration over choreography for a saga?",
  "Why is exactly-once delivery usually replaced by idempotent processing?",
  "How do you change an event schema without breaking consumers?"
 ]
},

monolith: {
 g: [
  ["Module folders with explicit public interfaces; docs/adr/0001 on module boundaries", "Folders without defined interfaces", "3–5 modules, each with a documented public interface", "Modules communicate through in-process events where appropriate"],
  ["import-linter or ArchUnit config; CI job in .github/workflows/; results/runs/ log of a run failing on a planted forbidden import", "Rules exist but don't run in CI", "Architecture tests run in CI and have failed once on purpose", "Layer rules as well as module independence"],
  ["workspace.dsl (or equivalent) in the repo; docs/adr/ with 3+ records", "Diagrams drawn by hand", "C4 diagrams generated from code and at least 3 ADRs", "Diagrams checked or regenerated in CI"],
  ["Extracted service; results/extract/DATE-before-after.csv with latency, error rate and deploy time", "Extraction without measurements", "Before and after measurements committed with the trade-offs explained", "Extraction reversed or adjusted based on the numbers"]
 ],
 d: [
  "results/runs/ log of a failed CI run on a planted forbidden import, linked in PROGRESS.md",
  "workspace.dsl and generated images or a How to run command",
  "results/extract/ measurements and README analysis"
 ],
 m: [
  "docs/adr/0001 names the bounded contexts and their public interfaces.",
  "Each module exposes a public interface (api.py or similar), and the app's tests pass.",
  "The import-linter (or ArchUnit) job in .github/workflows/ runs, and results/runs/ holds a log of it failing on a planted import.",
  "workspace.dsl and the generated diagrams are committed, with the render command in README.",
  "The extracted notifications service runs, and results/extract/DATE-before-after.csv is committed."
 ],
 r: ["G2", "G4", "D1", "D3"],
 t: {
  "https://martinfowler.com/bliki/BoundedContext.html": ["M1", "boundaries"],
  "https://www.eventstorming.com": ["M1", "domain discovery"],
  "https://martinfowler.com/bliki/MonolithFirst.html": ["M1", "M2", "why monolith first"],
  "https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity": ["M2", "M3", "modular monolith"],
  "https://c4model.com": ["M4", "diagrams"],
  "https://www.oreilly.com/library/view/building-evolutionary-architectures/9781492097532/": ["M3", "fitness functions"],
  "https://martinfowler.com/bliki/StranglerFigApplication.html": ["M5", "extraction"],
  "https://adr.github.io": ["M1", "M4", "decision records"],
  "https://import-linter.readthedocs.io": ["M3", "Python rules"],
  "https://www.archunit.org": ["M3", "Java rules"],
  "https://spring.io/projects/spring-modulith": ["M2", "M3", "Spring modules"],
  "https://docs.structurizr.com": ["M4", "diagrams as code"]
 },
 p: [
  ["Shared models across modules", "One models.py imported by every module"],
  ["Rules that never fail", "Linter config with ignore_imports covering the real violations"],
  ["Extracting for its own sake", "Extraction done with no measurement or ADR"],
  ["Diagrams drifting from code", "PNG diagrams committed with no source DSL"]
 ],
 q: [
  "How do you decide where one bounded context ends and another begins?",
  "What is a fitness function, and what makes a good one?",
  "What did the extraction cost, and when would it be worth it?",
  "Why record decisions in ADRs instead of in a wiki page?"
 ]
},

temporal: {
 g: [
  ["workflows/ and activities/ code; worker; tests with the Temporal test environment", "Fewer than 4 activities", "A 4–6 activity workflow that completes end to end", "Child workflows or continue-as-new for long histories"],
  ["Retry policies and timeouts in code; tests/test_compensation.py forcing a permanent failure", "Retries only", "Timeouts and retries on every activity, and compensation on permanent failure, tested", "Non-retryable error types modelled explicitly"],
  ["Signal and query handlers; a timer; tests/test_interaction.py using time skipping", "One of signal, query or timer", "Cancel signal, status query and a multi-day timer, tested with time skipping", "Updates (validated signals) as well"],
  ["Versioning or patching in code; results/runs/DATE-versioning.md with old and new runs", "Change deployed without versioning", "An old run finishes on old logic after a new version deploys", "Replay tests in CI against saved histories"]
 ],
 d: [
  "results/runs/DATE-worker-kill.md with the workflow id and final state",
  "tests/test_compensation.py",
  "results/runs/ versioning record"
 ],
 m: [
  "README How to run starts the dev server and worker, and the hello-workflow test passes.",
  "The workflow completes end to end in tests, and results/runs/DATE-worker-kill.md shows a run finishing after a worker restart.",
  "tests/test_compensation.py forces a permanent shipping failure and asserts refund and stock release.",
  "tests/test_interaction.py covers the cancel signal, status query and a 3-day timer using time skipping.",
  "results/runs/DATE-versioning.md shows an old run finishing on old logic after the new version deployed."
 ],
 r: ["G4", "D1", "D3"],
 t: {
  "https://docs.temporal.io": ["M1", "M2", "concepts"],
  "https://learn.temporal.io": ["M1", "courses"],
  "https://www.cs.cornell.edu/andru/cs711/2002fa/reading/sagas.pdf": ["M3", "compensation"],
  "https://docs.temporal.io/develop/python": ["M2", "M4", "M5", "SDK features", "versioning"],
  "https://github.com/temporalio/samples-python": ["M1", "M2", "examples"],
  "https://docs.temporal.io/cli": ["M1", "dev server"]
 },
 p: [
  ["Non-determinism in workflow code", "datetime.now(), random or network calls inside workflow functions"],
  ["No timeouts", "Activities without start_to_close_timeout"],
  ["Huge payloads in history", "Whole documents passed as activity arguments"],
  ["Unversioned changes", "Workflow logic edited with runs in flight and no patch or version"]
 ],
 q: [
  "Why must workflow code be deterministic?",
  "What's the difference between a retryable and non-retryable failure?",
  "How does Temporal resume a workflow after a worker crash?",
  "How do you change workflow code safely while old runs exist?"
 ]
},

tenant: {
 g: [
  ["Migrations enabling and forcing RLS; app role without bypass; tests/test_isolation.py", "RLS on some tables", "Every tenant table has RLS, the app role can't bypass it, and tests prove isolation", "Isolation tests generated for every table automatically"],
  ["Realm export in auth/ (no secrets); token mapper config; tests/test_auth.py for the middleware", "Login works, tenant not in token", "Tenant and roles come from the token into request context", "Multiple identity providers per tenant"],
  ["OpenFGA model in authz/; tests/test_authz.py for check calls; README examples", "Model written but not enforced", "Every protected endpoint checks OpenFGA, tested", "Relationship changes audited"],
  ["Rate limiter code; usage table; results/runs/DATE-noisy-tenant.md load test", "Limits without metering", "Per-tenant limits and daily usage counts", "Limits configurable per plan"]
 ],
 d: [
  "tests/test_isolation.py covering every endpoint, passing",
  "tests/test_authz.py removing a relationship and asserting access denied on the next request",
  "results/runs/ noisy-tenant load test showing other tenants' p95 latency within 20% of their baseline"
 ],
 m: [
  "docs/adr/0001 compares the three tenancy models and picks one.",
  "tests/test_isolation.py passes, connecting as the non-owner app role.",
  "tests/test_auth.py shows tenant and roles from a token reaching the request context.",
  "tests/test_authz.py shows every protected endpoint calling OpenFGA.",
  "results/runs/DATE-noisy-tenant.md shows limits holding under load, and the usage table has daily counts."
 ],
 r: ["G4", "D3"],
 t: {
  "https://docs.aws.amazon.com/whitepapers/latest/saas-tenant-isolation-strategies/saas-tenant-isolation-strategies.html": ["M1", "tenancy models"],
  "https://www.postgresql.org/docs/current/ddl-rowsecurity.html": ["M2", "row-level security"],
  "https://research.google/pubs/zanzibar-googles-consistent-global-authorization-system/": ["M4", "relationship-based access"],
  "https://www.oauth.com": ["M3", "OAuth and OIDC"],
  "https://zitadel.com/docs": ["M3", "identity provider"],
  "https://stripe.com/blog/rate-limiters": ["M5", "rate limiting"],
  "https://www.keycloak.org/documentation": ["M3", "identity provider"],
  "https://openfga.dev/docs": ["M4", "authorization model"]
 },
 p: [
  ["Testing as a superuser", "Tests connect as postgres, which bypasses RLS, so isolation tests pass trivially"],
  ["Tenant id from the request body", "tenant_id read from JSON input instead of the verified token"],
  ["Tenant setting leaking between requests", "set_config(..., false) on pooled connections"],
  ["Authorization only in the UI", "Buttons hidden but API endpoints unchecked"],
  ["RLS that only filters reads", "Policies created FOR SELECT only, or an INSERT/UPDATE policy with a loose WITH CHECK, so a request can write rows with another tenant's id"]
 ],
 q: [
  "What are the trade-offs between shared tables, schema per tenant and database per tenant?",
  "Why must the tenant come from the token, not the request?",
  "How does relationship-based access differ from role-based access?",
  "How do you stop one tenant's traffic from hurting others?"
 ]
},

local: {
 g: [
  ["App code with IndexedDB storage; results/runs/DATE-offline.md with steps and outcome", "Works offline after a fresh load only sometimes", "Loads and edits offline reliably", "Installable as a PWA with a service worker"],
  ["Sync setup; results/runs/DATE-merge.md with concurrent offline edits in two browsers", "Sync works online only", "Concurrent offline edits merge without loss", "Automated merge tests with two in-memory peers"],
  ["History view code; a test in tests/ restoring a previous version", "History visible, no restore", "History browsing and restore work", "Branching or named versions"],
  ["docs/adr/ or docs/compare.md with the second implementation and findings", "Notes only", "Both approaches built for the core feature and compared", "Comparison includes conflict cases and storage size"]
 ],
 d: [
  "results/runs/ offline record",
  "results/runs/ merge record or automated test",
  "README section answering when to pick a CRDT"
 ],
 m: [
  "PROGRESS.md has notes on the essay and the two-tab experiment.",
  "The app reloads with its data intact from IndexedDB, shown in a test or results/runs/DATE-persist.md.",
  "results/runs/DATE-merge.md (or an automated two-peer test) shows offline edits in two tabs merging.",
  "tests/ include restoring a previous version from history.",
  "docs/compare.md compares the Automerge and Postgres-backed versions, with the second implementation in the repo."
 ],
 r: ["G1", "G2", "D1"],
 t: {
  "https://www.inkandswitch.com/local-first/": ["M1", "principles"],
  "https://crdt.tech": ["M1", "M3", "CRDT theory"],
  "https://martin.kleppmann.com/2020/07/06/crdt-hard-parts-hydra.html": ["M3", "edge cases"],
  "https://localfirstweb.dev": ["M5", "tool landscape"],
  "https://automerge.org": ["M2", "M3", "M4", "Automerge"],
  "https://docs.yjs.dev": ["M5", "alternative CRDT"],
  "https://electric-sql.com/docs": ["M5", "Postgres sync"],
  "https://docs.powersync.com": ["M5", "Postgres sync"]
 },
 p: [
  ["Pre-release packages by accident", "package.json lists alpha versions of automerge-repo"],
  ["Last-write-wins hidden in app state", "Copying the CRDT into plain React state and writing it back wholesale"],
  ["Never testing offline", "No record of editing with the network off"],
  ["Unbounded history", "Document size grows without compaction or snapshots"]
 ],
 q: [
  "What makes a data type conflict-free?",
  "What does local-first give users that a cloud app doesn't?",
  "When is server-authoritative sync the better choice?",
  "How do CRDTs handle deletes?"
 ]
},

k8s: {
 g: [
  ["Cluster creation script or config (kind.yaml, k3s install notes); README How to run", "Cluster created by hand, no script", "Cluster created from a script in the repo", "Also reproducible on a VPS"],
  ["platform/ repo layout; app-of-apps manifests; Argo CD managing itself", "Some apps applied by hand", "Everything, including Argo CD, managed from Git", "Sync waves and health checks configured"],
  ["cert-manager issuer; SealedSecret manifests, and no kind: Secret manifests in the repo", "TLS or secrets, not both", "TLS certificates issued and every secret sealed", "Secret scanning blocks plain-text secrets in CI"],
  ["templates/ golden-path chart or ApplicationSet; README guide; a pull request that added an app", "Template exists, unused", "A new app deployed from one pull request using the template", "Preview environments per pull request"]
 ],
 d: [
  "results/runs/DATE-rebuild.md: cluster deleted, bootstrap command, and the time until every Argo CD app is Healthy and Synced (target under 15 minutes)",
  "No kind: Secret manifests in the repo, and a gitleaks (or similar) report in results/runs/ with no findings",
  "The pull request that added an app, linked in PROGRESS.md, and a results/runs/ Argo CD status showing the new app Healthy"
 ],
 m: [
  "scripts/create-cluster.sh (or kind.yaml) creates the cluster, and README How to run uses it.",
  "platform/ holds the app-of-apps, and results/runs/ shows argocd app list with every app Synced.",
  "results/runs/ shows the Gateway, cert-manager and Sealed Secrets apps Healthy, with an issued certificate.",
  "Two apps (two of your projects, or a sample app such as podinfo) deploy from Git and show Healthy in results/runs/.",
  "templates/ holds the golden-path chart, and a pull request that used it is linked in PROGRESS.md."
 ],
 r: ["G1", "G2", "G3", "G4", "D1", "D3"],
 t: {
  "https://opengitops.dev": ["M2", "GitOps principles"],
  "https://argo-cd.readthedocs.io": ["M2", "Argo CD"],
  "https://github.com/kelseyhightower/kubernetes-the-hard-way": ["M1", "cluster internals"],
  "https://tag-app-delivery.cncf.io/whitepapers/platforms/": ["M5", "platform thinking"],
  "https://helm.sh/docs/": ["M4", "M5", "packaging"],
  "https://gateway-api.sigs.k8s.io": ["M3", "traffic routing"],
  "https://argo-cd.readthedocs.io/en/stable/operator-manual/cluster-bootstrapping/": ["M2", "app of apps"],
  "https://argo-cd.readthedocs.io/en/stable/operator-manual/applicationset/Generators-Pull-Request/": ["M5", "preview environments"],
  "https://kind.sigs.k8s.io": ["M1", "local cluster"],
  "https://docs.k3s.io": ["M1", "VPS cluster"],
  "https://cert-manager.io/docs/": ["M3", "certificates"],
  "https://github.com/bitnami-labs/sealed-secrets": ["M3", "secrets"]
 },
 p: [
  ["kubectl apply outside Git", "Resources in the cluster with no manifest in the repo; drift in Argo CD"],
  ["Secrets base64 encoded and committed", "kind: Secret manifests in the repo"],
  ["Losing the Sealed Secrets key", "No backup of the controller key; secrets unreadable after rebuild"],
  ["Using retired ingress-nginx", "New Ingress resources for ingress-nginx instead of Gateway API"]
 ],
 q: [
  "What makes a deployment GitOps rather than CI-driven?",
  "How does Sealed Secrets keep secrets safe in a public repo?",
  "What's the app-of-apps pattern for?",
  "What should a golden path include, and what should it leave to teams?"
 ]
},

otel: {
 g: [
  ["Instrumentation config per service; propagation in message headers; results/traces/DATE-checkout.json export", "HTTP spans only", "One trace spans every service, including message hops", "Span links for batch consumers"],
  ["Trace ids in log lines; exemplars or derived fields set in Grafana provisioning files; sample log lines with trace ids in results/traces/", "Separate signals, not linked", "Logs and metrics link to traces", "Profiles linked too"],
  ["docs/slo.md with SLIs, objectives and windows; recording rules", "SLOs written but not measured", "2–3 SLOs per journey measured with error budgets", "Error-budget policy agreed and written"],
  ["Alert rules in the repo; results/runs/DATE-burn-alert.md from a load test", "Static threshold alerts", "Multi-window burn-rate alerts that fired during a bad load test and stayed quiet through at least 1 hour of normal traffic", "Alerts routed with runbooks"]
 ],
 d: [
  "results/traces/ checkout trace covering every service",
  "results/runs/ burn-rate alert record, and a quiet-period record of at least 1 hour",
  "README walkthrough from a slow trace to its logs, using a trace id from results/traces/"
 ],
 m: [
  "docker-compose.yml runs the otel-lgtm backend, and results/runs/ shows a test span arriving.",
  "results/traces/ holds a trace from every service, and a sample log line carries its trace id.",
  "results/traces/DATE-checkout.json shows one trace crossing a message hop.",
  "docs/slo.md and the recording rules are committed, and the dashboard JSON shows error budgets.",
  "Alert rules are in the repo, and results/runs/DATE-burn-alert.md shows the alert firing under load and staying quiet through 1 hour of normal traffic."
 ],
 r: ["G1", "G2", "G3", "G4", "D1", "D2", "D3"],
 t: {
  "https://sre.google/sre-book/service-level-objectives/": ["M4", "SLIs and SLOs"],
  "https://sre.google/workbook/alerting-on-slos/": ["M5", "burn-rate alerts"],
  "https://www.oreilly.com/library/view/observability-engineering/9781492076438/": ["M2", "M4", "observability practice"],
  "https://github.com/open-telemetry/opentelemetry-demo": ["M2", "M3", "reference system"],
  "https://opentelemetry.io/docs/zero-code/python/": ["M2", "auto-instrumentation"],
  "https://opentelemetry.io/docs/specs/semconv/messaging/": ["M3", "message propagation"],
  "https://prometheus.io/docs/": ["M4", "M5", "metrics", "alert rules"],
  "https://grafana.com/docs/tempo/latest/": ["M2", "traces"],
  "https://grafana.com/docs/loki/latest/": ["M2", "logs"],
  "https://opentelemetry.io/docs/": ["M2", "concepts"],
  "https://github.com/grafana/docker-otel-lgtm": ["M1", "backend"],
  "https://grafana.com/docs/pyroscope/latest/": ["profiling"]
 },
 p: [
  ["Wrong exporter protocol", "OTLP endpoint on port 4318 with the default gRPC exporter; no traces arrive"],
  ["Broken context at message hops", "Consumers start new traces because headers aren't injected or extracted"],
  ["High-cardinality metric labels", "User ids or order ids as metric labels"],
  ["Alerting on causes", "CPU and memory alerts with no SLO-based alerts"]
 ],
 q: [
  "How does trace context travel across a message queue?",
  "What makes a good SLI for a checkout journey?",
  "Why use multiple windows for burn-rate alerts?",
  "Why are high-cardinality labels a problem for metrics but fine for traces?"
 ]
},

chaos: {
 g: [
  ["load/ k6 scripts with thresholds; docs/slo.md (or the observability project's SLOs) stating the latency and error objectives; results/load/DATE-baseline.json", "Script without thresholds", "Ramp profile whose k6 thresholds equal the SLO in docs/slo.md", "Several journeys with realistic mixes"],
  ["results/load/DATE-breaking-point.csv with throughput, latency and errors per stage", "One load level", "Breaking point and the first failing component identified", "Capacity model predicting the breaking point"],
  ["Toxiproxy or Chaos Mesh config in the repo; results/chaos/DATE-faults.md", "One fault type", "Latency, errors and outage each injected with recorded effect", "Fault scenarios scripted and repeatable"],
  ["Resilience code (timeouts, retries with jitter, breakers, shedding); before and after files in results/load/ for each pattern", "Patterns added without re-testing", "Each pattern added with a before and after run", "Retry budgets and adaptive concurrency limits"]
 ],
 d: [
  "results/load/ breaking-point file and README explanation",
  "results/load/ before and after runs for the slow-dependency scenario, with checkout error rate and p95 within the SLO after the fix",
  "docs/postmortems/DATE.md"
 ],
 m: [
  "load/ holds the k6 script with thresholds, and results/load/DATE-baseline.json and DATE-breaking-point.csv are committed.",
  "Toxiproxy or Chaos Mesh config is in the repo, and results/chaos/DATE-faults.md records each fault with its hypothesis and observed effect.",
  "results/chaos/DATE-faults.md links a trace or dashboard export for each fault, showing where errors spread.",
  "results/load/ holds a before and after run for each pattern (timeouts, retries, breakers, shedding).",
  "The game-day script and docs/postmortems/DATE.md are committed."
 ],
 r: ["G2", "G3", "G4", "D1", "D2", "D3"],
 t: {
  "https://martinfowler.com/bliki/CircuitBreaker.html": ["M4", "circuit breakers"],
  "https://aws.amazon.com/builders-library/using-load-shedding-to-avoid-overload/": ["M4", "load shedding"],
  "https://sre.google/sre-book/postmortem-culture/": ["M5", "post-incident review"],
  "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/": ["M4", "timeouts", "retries"],
  "https://principlesofchaos.org": ["M2", "M5", "chaos principles"],
  "https://pragprog.com/titles/mnee2/release-it-second-edition/": ["M4", "stability patterns"],
  "https://www.pollydocs.org": ["M4", ".NET resilience"],
  "https://grafana.com/docs/k6/latest/": ["M1", "load testing"],
  "https://github.com/Shopify/toxiproxy": ["M2", "fault injection"],
  "https://chaos-mesh.org/docs/": ["M2", "Kubernetes faults"],
  "https://resilience4j.readme.io": ["M4", "JVM resilience"]
 },
 p: [
  ["Retries without backoff or limits", "Retry loops with fixed sleep and no cap; load multiplies during failures"],
  ["Load testing from the same machine", "k6 and the system under test share CPU; results understate capacity"],
  ["Timeouts longer than callers'", "Downstream timeout exceeds upstream timeout"],
  ["Chaos without a hypothesis", "Faults injected with no expected outcome written down"]
 ],
 q: [
  "Why can retries make an outage worse?",
  "What does a circuit breaker protect, and what does it cost?",
  "How do you pick timeouts across a call chain?",
  "What makes a post-incident review useful rather than blaming?"
 ]
},

iac: {
 g: [
  ["Budget as code in infra/ (google_billing_budget or aws_budgets_budget) or, if created by hand, a CLI export in results/cost/DATE-budget.json; docs/adr on cost limits", "Budget planned, not created", "Budget with alerts at 50, 80 and 100% exists before the first deploy", "Automated action (such as disabling billing or scaling to zero) on breach"],
  ["infra/ modules; results/runs/DATE-apply.log; app reachable", "Deployed by hand", "Service deployed by OpenTofu or Terraform from the repo", "Modules with variables, outputs and tests"],
  ["Remote state backend config; envs/dev and envs/prod variables", "One environment", "Dev and prod from the same modules with remote state and locking", "Promotion from dev to prod automated"],
  [".github/workflows/deploy.yml with OIDC; no keys in repository secrets", "CI uses stored keys", "Plan on pull request, apply on merge, via OIDC only", "Policy checks block risky plans"]
 ],
 d: [
  "results/cost/ monthly cost export (CLI or billing export) showing spend under budget",
  ".github/workflows/deploy.yml with permissions id-token: write and no secrets.* cloud keys; results/runs/ log of a deploy on merge",
  "results/runs/DATE-destroy.log with nothing left behind"
 ],
 m: [
  "Budget alerts at 50, 80 and 100% exist as code in infra/ or as a CLI export in results/cost/.",
  "results/runs/DATE-apply.log shows a first apply from the repo, and the service URL answers.",
  "envs/dev and envs/prod use the same modules, with a remote state backend and locking configured.",
  "results/runs/ holds a CI plan log from a pull request and an apply log from a merge, both authenticated through OIDC.",
  "A Checkov or OPA step runs on every plan in CI, and README documents the tear-down command."
 ],
 r: ["G1", "G2", "G3", "G4", "D1", "D2", "D3"],
 t: {
  "https://opentofu.org/docs/": ["M2", "M3", "IaC language", "state"],
  "https://developer.hashicorp.com/terraform/tutorials": ["M2", "M3", "hands-on"],
  "https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/about-security-hardening-with-openid-connect": ["M4", "keyless CI"],
  "https://registry.terraform.io/providers/hashicorp/google/latest/docs/resources/cloud_run_v2_service": ["M2", "Cloud Run resource"],
  "https://cloud.google.com/billing/docs/how-to/budgets": ["M1", "budgets"],
  "https://github.com/google-github-actions/auth": ["M4", "GCP OIDC"],
  "https://www.conftest.dev": ["M5", "policy"],
  "https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html": ["M1", "budgets"],
  "https://cloud.google.com/run/docs": ["M2", "serverless containers"],
  "https://aws.amazon.com/free/": ["M1", "free tier"],
  "https://www.checkov.io": ["M5", "policy"]
 },
 p: [
  ["State committed to Git", "terraform.tfstate in the repo"],
  ["Long-lived keys in CI", "Cloud access keys stored as repository secrets"],
  ["Destroy blocked by protection", "google_cloud_run_v2_service without deletion_protection = false; destroy fails"],
  ["Unbounded scaling", "No max instance count on the service"],
  ["OIDC trust that's too broad", "The trust condition doesn't pin the repository and branch (sub claim or attribute condition), so any workflow in the org can deploy"]
 ],
 q: [
  "Why must state be stored remotely with locking?",
  "How does OIDC remove the need for stored cloud keys?",
  "What can a budget alert not protect you from?",
  "How do you keep dev and prod from drifting apart?"
 ]
},

contracts: {
 g: [
  ["Consumer tests in the consumer repo or folder; pacts/ files generated", "Pact file written by hand", "Consumer tests generate pacts for every interaction the consumer uses", "Message (event) pacts as well as HTTP"],
  ["Provider verification job in .github/workflows/; provider state handlers in the provider tests", "Verification run by hand", "CI verifies every pact with provider states for the data each needs", "Pending and work-in-progress pacts handled"],
  ["Schemathesis run in CI; results/contracts/DATE-schemathesis.txt", "Run once locally", "Runs in CI and passes", "Stateful (linked) operations tested too"],
  ["Pact Broker in docker-compose.yml; can-i-deploy and record-deployment steps; oasdiff and event-schema checks in .github/workflows/", "Broker without gating", "Deploys gated by can-i-deploy --to-environment, with record-deployment after each deploy, plus breaking-change checks", "Webhooks trigger provider verification whenever a pact changes"]
 ],
 d: [
  "results/runs/ log of a CI run failing on a planted breaking provider change, linked in PROGRESS.md",
  "results/contracts/DATE-schemathesis.txt with no failures",
  "Deploy workflow with can-i-deploy, and a results/runs/ log of a blocked deploy"
 ],
 m: [
  "pacts/ holds a pact file written by a consumer test in tests/.",
  "tests/test_provider.py verifies the pact against the running provider, with a state handler for every given() state.",
  "README How to run starts the broker, and results/runs/ holds publish and verification logs from CI.",
  "results/contracts/DATE-schemathesis.txt shows a clean run, with fixes for what it found committed.",
  "The deploy workflow runs can-i-deploy, record-deployment, oasdiff and the event-schema check, and results/runs/ holds a blocked example."
 ],
 r: ["G2", "G3", "G4", "D1", "D2", "D3"],
 t: {
  "https://martinfowler.com/bliki/ContractTest.html": ["M1", "contract tests"],
  "https://martinfowler.com/articles/consumerDrivenContracts.html": ["M1", "M2", "consumer-driven contracts"],
  "https://martinfowler.com/articles/microservice-testing/": ["M1", "test strategy"],
  "https://docs.pact.io/pact_broker/can_i_deploy": ["M5", "release gating"],
  "https://spec.openapis.org/oas/latest.html": ["M4", "OpenAPI"],
  "https://docs.pact.io": ["M1", "M2", "M3", "Pact concepts", "provider states", "broker"],
  "https://github.com/pact-foundation/pact-python": ["M1", "M2", "Python API"],
  "https://schemathesis.readthedocs.io": ["M4", "schema-based testing"],
  "https://github.com/oasdiff/oasdiff": ["M5", "breaking changes"],
  "https://www.asyncapi.com/docs": ["M5", "event schemas"]
 },
 p: [
  ["Over-specified contracts", "Exact values instead of matchers; harmless provider changes fail verification"],
  ["Contracts written by the provider", "Pact files edited by hand or generated from the provider's own tests"],
  ["Missing provider states", "given() states with no handler; verification passes against whatever data happens to exist"],
  ["Old pact-python 2.x tutorials", "Consumer and Provider classes imported as in pact-python 2.x, which don't match the current API"]
 ],
 q: [
  "How do contract tests differ from end-to-end tests?",
  "Why should the consumer, not the provider, write the contract?",
  "What does can-i-deploy check?",
  "What can schema-based fuzzing find that contracts can't?"
 ]
}

});
