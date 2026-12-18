# Contract testing between services

- **id:** `contracts` · **spec:** 1.2
- **Area:** Software architecture · **Level:** Intermediate · **Time:** 2 weekends · **Cost:** $0
- **Technologies:** Pact, Pact Broker, Schemathesis, OpenAPI, oasdiff, AsyncAPI

Catch breaking changes between services before deploy with consumer-driven contracts, schema-based fuzzing and breaking-change checks.

## Why

End-to-end tests across services are slow and flaky, so breaking API changes usually reach production anyway. Contract tests catch them in seconds at build time, and they make each team's assumptions about the others explicit.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. Consumer-driven contracts with Pact between two toy-shop services (or any two services you have)

- **Evidence:** Consumer tests in the consumer repo or folder; pacts/ files generated
- **Partial:** Pact file written by hand
- **Met:** Consumer tests generate pacts for every interaction the consumer uses
- **Exceeded:** Message (event) pacts as well as HTTP

### G2. Provider verification in the provider's CI, with provider states for the data each interaction needs (needs a real run)

- **Evidence:** Provider verification job in .github/workflows/; provider state handlers in the provider tests
- **Partial:** Verification run by hand
- **Met:** CI verifies every pact with provider states for the data each needs
- **Exceeded:** Pending and work-in-progress pacts handled

### G3. Property-based API testing from the OpenAPI schema with Schemathesis (needs a real run)

- **Evidence:** Schemathesis run in CI; results/contracts/DATE-schemathesis.txt
- **Partial:** Run once locally
- **Met:** Runs in CI and passes
- **Exceeded:** Stateful (linked) operations tested too

### G4. Breaking-change checks for OpenAPI and event schemas, and can-i-deploy gating releases through a Pact Broker (needs a real run)

- **Evidence:** Pact Broker in docker-compose.yml; can-i-deploy and record-deployment steps; oasdiff and event-schema checks in .github/workflows/
- **Partial:** Broker without gating
- **Met:** Deploys gated by can-i-deploy --to-environment, with record-deployment after each deploy, plus breaking-change checks
- **Exceeded:** Webhooks trigger provider verification whenever a pact changes

## Learning goals

- Consumer-driven contracts vs end-to-end tests
- Property-based testing from an API schema
- Evolving APIs and events safely, gated by can-i-deploy

## Milestones

### M1. First contract

A consumer test that records what it needs from the provider into a pact file.

**Finished when:** pacts/ holds a pact file written by a consumer test in tests/.

### M2. Verify the provider

Replay the pact against the real provider; add provider states to set up data.

**Finished when:** tests/test_provider.py verifies the pact against the running provider, with a state handler for every given() state.

### M3. Broker

Run a Pact Broker; publish pacts from consumer CI and verification results from provider CI.

**Finished when:** README How to run starts the broker, and results/runs/ holds publish and verification logs from CI.

### M4. Schema testing

Schemathesis against the provider's OpenAPI schema; fix what it finds.

**Finished when:** results/contracts/DATE-schemathesis.txt shows a clean run, with fixes for what it found committed.

### M5. Gate releases

can-i-deploy in CI, plus breaking-change diffs on OpenAPI (oasdiff) and AsyncAPI or event schemas.

**Finished when:** The deploy workflow runs can-i-deploy, record-deployment, oasdiff and the event-schema check, and results/runs/ holds a blocked example.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js contracts ../contracts-project
cd ../contracts-project && git init
```

1. Install the tools (pact-python 3 and later have a new API; older tutorials won't match).

```
uv init
uv add --dev pact-python pytest requests schemathesis
uv add fastapi uvicorn
```

2. Write the consumer test. It starts a mock provider, checks your client against it and writes pacts/orders-web-orders-api.json.

```
import pytest, requests
from pact import Pact, match

@pytest.fixture
def pact():
    p = Pact("orders-web", "orders-api").with_specification("V4")
    yield p
    p.write_file("pacts")

def test_get_order(pact):
    (pact.upon_receiving("a request for an existing order")
         .given("order 42 exists")
         .with_request("GET", "/orders/42")
         .will_respond_with(200)
         .with_body({"id": match.int(42), "status": match.str("paid")}))
    with pact.serve() as srv:
        r = requests.get(f"{srv.url}/orders/42")
        assert r.json()["status"] == "paid"
```

3. Run a minimal provider and verify it against the pact.

```
# api.py
from fastapi import FastAPI
app = FastAPI()

@app.get("/orders/{order_id}")
def get_order(order_id: int) -> dict:
    return {"id": order_id, "status": "paid"}
```

4. Start it and verify.

```
uv run uvicorn api:app --port 8000 &
uv run python -c "from pact import Verifier; Verifier('orders-api').add_transport(url='http://localhost:8000').add_source('pacts/').verify()"
```

5. Fuzz the same API from its OpenAPI schema.

```
uv run schemathesis run http://localhost:8000/openapi.json
```

6. Now rename status to state in the provider and watch verification fail. That's the bug contract tests exist to catch.

**Stretch:** Gate the toy shop's deploys with can-i-deploy in CI.

## Done when

- **D1.** A breaking provider change fails CI before merge _(needs a real run)_  
  _Evidence:_ results/runs/ log of a CI run failing on a planted breaking provider change, linked in PROGRESS.md
- **D2.** Schemathesis runs clean against the provider _(needs a real run)_  
  _Evidence:_ results/contracts/DATE-schemathesis.txt with no failures
- **D3.** Deploys are gated by can-i-deploy _(needs a real run)_  
  _Evidence:_ Deploy workflow with can-i-deploy, and a results/runs/ log of a blocked deploy

## Pitfalls and misconceptions

- **Over-specified contracts.** Symptom in code: Exact values instead of matchers; harmless provider changes fail verification
- **Contracts written by the provider.** Symptom in code: Pact files edited by hand or generated from the provider's own tests
- **Missing provider states.** Symptom in code: given() states with no handler; verification passes against whatever data happens to exist
- **Old pact-python 2.x tutorials.** Symptom in code: Consumer and Provider classes imported as in pact-python 2.x, which don't match the current API

## Check your understanding

1. How do contract tests differ from end-to-end tests?
2. Why should the consumer, not the provider, write the contract?
3. What does can-i-deploy check?
4. What can schema-based fuzzing find that contracts can't?

## Reading

### Start here

- [ContractTest (Martin Fowler)](https://martinfowler.com/bliki/ContractTest.html): What contract tests are for. _Covers: M1, contract tests_
- [Consumer-driven contracts (Ian Robinson)](https://martinfowler.com/articles/consumerDrivenContracts.html): The pattern behind Pact. _Covers: M1, M2, consumer-driven contracts_
- [Testing strategies in a microservice architecture (Toby Clemson)](https://martinfowler.com/articles/microservice-testing/): Where contract tests sit among other tests. _Covers: M1, test strategy_

### Go deeper

- [Pact: can-i-deploy](https://docs.pact.io/pact_broker/can_i_deploy): Gating releases on verified contracts. _Covers: M5, release gating_
- [OpenAPI specification](https://spec.openapis.org/oas/latest.html): The schema Schemathesis tests against. _Covers: M4, OpenAPI_

### Tools and docs

- [Pact docs](https://docs.pact.io): Concepts, provider states and the broker. _Covers: M1, M2, M3, Pact concepts, provider states, broker_
- [pact-python](https://github.com/pact-foundation/pact-python): Python library and examples. _Covers: M1, M2, Python API_
- [Schemathesis](https://schemathesis.readthedocs.io): Property-based API testing. _Covers: M4, schema-based testing_
- [oasdiff](https://github.com/oasdiff/oasdiff): Breaking-change detection for OpenAPI. _Covers: M5, breaking changes_
- [AsyncAPI](https://www.asyncapi.com/docs): Schemas for event-driven APIs. _Covers: M5, event schemas_

Learning path: Architect's track (previous: monolith, next: temporal).

Repo conventions: see conventions.md.
