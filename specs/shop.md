# Event-driven microservices toy shop

- **id:** `shop` · **spec:** 1.2
- **Area:** Software architecture · **Level:** Advanced · **Time:** 4 weekends · **Cost:** $0
- **Technologies:** NATS / Kafka, Postgres per service, Transactional outbox, Go / Kotlin / TypeScript, Docker Compose

Orders, payments, inventory and shipping as separate services that talk through events, with a saga for checkout.

## Why

Distributed systems are where architecture decisions bite. A small shop with four services and real events makes eventual consistency, idempotency and sagas concrete instead of theoretical.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. Four services (orders, payments, inventory, shipping), each with its own Postgres database

- **Evidence:** services/ folder per service; docker-compose.yml with one database per service; tests per service
- **Partial:** Shared database
- **Met:** Four services, each owning its own database
- **Exceeded:** Each service deployable and versioned independently

### G2. Communication through events on NATS JetStream or Kafka, published with the transactional outbox

- **Evidence:** Outbox table and relay per service; tests/ proving publish happens only after commit
- **Partial:** Events published directly after the database write
- **Met:** Every event goes through the outbox, tested by a crash between commit and publish
- **Exceeded:** Relay with ordering per aggregate and metrics

### G3. A checkout saga with compensations when payment or stock fails

- **Evidence:** Saga code; tests for payment failure and stock failure; docs/adr comparing choreography and orchestration
- **Partial:** Happy path only
- **Met:** Both failure paths compensate correctly, tested
- **Exceeded:** Both saga styles built and compared

### G4. Idempotent consumers that survive redelivery, and versioned event schemas

- **Evidence:** processed_messages table; redelivery test; event schema versions in schemas/
- **Partial:** Idempotency in some consumers
- **Met:** Every consumer idempotent and a v2 event consumed by an old consumer
- **Exceeded:** Schema compatibility checked in CI

## Learning goals

- Eventual consistency and idempotent consumers
- Sagas: choreography vs orchestration
- Versioning event schemas

## Milestones

### M1. Two services

Orders and payments with one event each way; get delivery and acknowledgement right.

**Finished when:** tests/ show orders and payments exchanging one event each way, with acknowledgements.

### M2. Outbox

Write events to an outbox table in the same transaction as the state change; a relay publishes them.

**Finished when:** tests/test_outbox.py crashes the service between commit and publish, and the event is still published exactly once.

### M3. Saga

Add inventory and shipping; implement checkout as a saga (choreography or orchestration) with compensations. Building the other style too and comparing them is the Exceeded level.

**Finished when:** tests/ cover payment failure and stock failure, each compensating correctly.

### M4. Failure

Kill services mid-saga; replay events; prove consumers are idempotent.

**Finished when:** results/runs/DATE-kill-drill.md records each service killed mid-saga, with final balances and stock checked.

### M5. Evolve

Change an event's schema without breaking old consumers; document the events with AsyncAPI.

**Finished when:** schemas/ holds v1 and v2 of an event and an AsyncAPI document, and tests/test_schema_compat.py has an old consumer reading v2.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js shop ../shop-project
cd ../shop-project && git init
```

1. Run NATS with JetStream enabled.

```
docker run -d --name nats -p 4222:4222 -p 8222:8222 nats:latest -js -m 8222
```

2. Start with one repo, a folder per service, and a compose file with a Postgres per service. Use whichever language you want to practise.

3. Make every consumer idempotent from day one with a processed-messages table.

```
CREATE TABLE processed_messages (
  message_id uuid PRIMARY KEY,
  processed_at timestamptz NOT NULL DEFAULT now()
);
-- In the same transaction as the business change:
INSERT INTO processed_messages (message_id) VALUES ($1)
ON CONFLICT DO NOTHING;  -- 0 rows inserted means already handled: skip
```

4. Write an ADR for choreography vs orchestration before building the saga.

**Stretch:** Break it on purpose with the chaos project and fix what fails.

## Done when

- **D1.** Killing any service mid-checkout never leaves money taken without stock reserved _(needs a real run)_  
  _Evidence:_ results/runs/DATE-kill-drill.md: each service killed mid-checkout, final balances and stock checked
- **D2.** Redelivering every event twice changes nothing  
  _Evidence:_ tests/test_redelivery.py replaying every event twice
- **D3.** An old consumer keeps working after an event schema change  
  _Evidence:_ tests/test_schema_compat.py with an old consumer reading the new event version

## Pitfalls and misconceptions

- **Dual writes.** Symptom in code: Database commit followed by a direct publish call with no outbox
- **Non-idempotent consumers.** Symptom in code: Handlers that increment or charge without checking a message id
- **Distributed monolith.** Symptom in code: Services calling each other synchronously in a chain for checkout
- **Breaking event changes.** Symptom in code: Renamed or removed event fields with no version bump

## Check your understanding

1. What failure does the outbox pattern prevent?
2. When would you choose orchestration over choreography for a saga?
3. Why is exactly-once delivery usually replaced by idempotent processing?
4. How do you change an event schema without breaking consumers?

## Reading

### Start here

- [Idempotent consumer pattern](https://microservices.io/patterns/communication-style/idempotent-consumer.html): Handling redelivery safely. _Covers: M4, idempotency_
- [Saga pattern (microservices.io)](https://microservices.io/patterns/data/saga.html): Choreography vs orchestration. _Covers: M3, sagas_
- [Transactional outbox (microservices.io)](https://microservices.io/patterns/data/transactional-outbox.html): Reliable event publishing. _Covers: M2, outbox_

### Go deeper

- [Building Microservices, 2nd ed. (Sam Newman)](https://samnewman.io/books/building_microservices_2nd_edition/): Book: boundaries, communication, sagas. _Covers: M1, M3, service boundaries_
- [Enterprise Integration Patterns](https://www.enterpriseintegrationpatterns.com): The messaging pattern catalogue. _Covers: M1, messaging patterns_
- [Sagas (Garcia-Molina and Salem, 1987)](https://www.cs.cornell.edu/andru/cs711/2002fa/reading/sagas.pdf): The original paper. _Covers: M3, compensation_

### Tools and docs

- [Docker Compose](https://docs.docker.com/compose/): Running the services together. _Covers: M1, local stack_
- [NATS JetStream](https://docs.nats.io/nats-concepts/jetstream): Streams, consumers, acknowledgements. _Covers: M1, M4, delivery and acks_
- [CloudEvents](https://cloudevents.io): Standard event envelope. _Covers: M5, event envelope_
- [AsyncAPI](https://www.asyncapi.com/docs): Documenting event-driven APIs. _Covers: M5, event documentation_

Learning path: Real-time systems (previous: none, next: cdc).

Repo conventions: see conventions.md.
