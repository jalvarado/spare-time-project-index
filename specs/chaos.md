# Load and chaos testing

- **id:** `chaos` · **spec:** 1.2
- **Area:** Platform & ops · **Level:** Intermediate · **Time:** 1–2 weekends · **Cost:** $0
- **Technologies:** k6, Toxiproxy, Chaos Mesh, Resilience4j / Polly

Push your services to their limits and inject latency, failures and partitions to see which resilience patterns actually help.

## Why

Resilience patterns are easy to name and hard to get right. Load and fault injection show which timeouts, retries and circuit breakers actually help, and which make things worse.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. A k6 load profile for the main user journey, with thresholds

- **Evidence:** load/ k6 scripts with thresholds; docs/slo.md (or the observability project's SLOs) stating the latency and error objectives; results/load/DATE-baseline.json
- **Partial:** Script without thresholds
- **Met:** Ramp profile whose k6 thresholds equal the SLO in docs/slo.md
- **Exceeded:** Several journeys with realistic mixes

### G2. Find the throughput where latency or errors break your SLO (needs a real run)

- **Evidence:** results/load/DATE-breaking-point.csv with throughput, latency and errors per stage
- **Partial:** One load level
- **Met:** Breaking point and the first failing component identified
- **Exceeded:** Capacity model predicting the breaking point

### G3. Inject latency, errors and outages with Toxiproxy (Docker) or Chaos Mesh (Kubernetes) (needs a real run)

- **Evidence:** Toxiproxy or Chaos Mesh config in the repo; results/chaos/DATE-faults.md
- **Partial:** One fault type
- **Met:** Latency, errors and outage each injected with recorded effect
- **Exceeded:** Fault scenarios scripted and repeatable

### G4. Add timeouts, retries with jitter, circuit breakers and backpressure, and show the before and after (needs a real run)

- **Evidence:** Resilience code (timeouts, retries with jitter, breakers, shedding); before and after files in results/load/ for each pattern
- **Partial:** Patterns added without re-testing
- **Met:** Each pattern added with a before and after run
- **Exceeded:** Retry budgets and adaptive concurrency limits

## Learning goals

- Timeouts, retries, circuit breakers and backpressure
- Capacity planning from load curves
- Running game days

## Milestones

### M1. Baseline load

Ramp test with k6; record the latency curve and breaking point.

**Finished when:** load/ holds the k6 script with thresholds, and results/load/DATE-baseline.json and DATE-breaking-point.csv are committed.

### M2. Inject faults

Put Toxiproxy between services and their dependencies; add latency and resets.

**Finished when:** Toxiproxy or Chaos Mesh config is in the repo, and results/chaos/DATE-faults.md records each fault with its hypothesis and observed effect.

### M3. Observe

Use the observability stack to see how failures spread.

**Finished when:** results/chaos/DATE-faults.md links a trace or dashboard export for each fault, showing where errors spread.

### M4. Fix

Timeouts on every call, bounded retries with jitter, circuit breakers, load shedding.

**Finished when:** results/load/ holds a before and after run for each pattern (timeouts, retries, breakers, shedding).

### M5. Game day

Script a scenario, run it, write a short post-incident review.

**Finished when:** The game-day script and docs/postmortems/DATE.md are committed.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js chaos ../chaos-project
cd ../chaos-project && git init
```

1. Write a k6 script with stages and thresholds.

```
import http from 'k6/http';
import { check } from 'k6';

export const options = {
  stages: [{ duration: '1m', target: 50 }, { duration: '3m', target: 200 }, { duration: '1m', target: 0 }],
  thresholds: { http_req_failed: ['rate<0.01'], http_req_duration: ['p(95)<500'] },
};

export default function () {
  const r = http.post('http://localhost:8000/checkout', JSON.stringify({ sku: 'A1', qty: 1 }),
                      { headers: { 'Content-Type': 'application/json' } });
  check(r, { 'status 200': (res) => res.status === 200 });
}
```

2. Run it.

```
k6 run load.js
```

3. Put Toxiproxy in front of a dependency and add 500 ms of latency. Install toxiproxy-cli on your machine (brew install toxiproxy, or the release binary). --net host only works on Linux; on macOS run the toxiproxy-server binary directly.

```
docker run -d --name toxiproxy --net host ghcr.io/shopify/toxiproxy
toxiproxy-cli create -l localhost:25432 -u localhost:5432 payments_db
toxiproxy-cli toxic add -t latency -a latency=500 payments_db
```

4. Point the service at port 25432, re-run the load test and compare.

**Stretch:** Write a post-incident review for the worst failure you find.

## Done when

- **D1.** You know your system's breaking point and the first thing that breaks _(needs a real run)_  
  _Evidence:_ results/load/ breaking-point file and README explanation
- **D2.** A slow dependency no longer takes down the whole checkout _(needs a real run)_  
  _Evidence:_ results/load/ before and after runs for the slow-dependency scenario, with checkout error rate and p95 within the SLO after the fix
- **D3.** You have one written post-incident review _(needs a real run)_  
  _Evidence:_ docs/postmortems/DATE.md

## Pitfalls and misconceptions

- **Retries without backoff or limits.** Symptom in code: Retry loops with fixed sleep and no cap; load multiplies during failures
- **Load testing from the same machine.** Symptom in code: k6 and the system under test share CPU; results understate capacity
- **Timeouts longer than callers'.** Symptom in code: Downstream timeout exceeds upstream timeout
- **Chaos without a hypothesis.** Symptom in code: Faults injected with no expected outcome written down

## Check your understanding

1. Why can retries make an outage worse?
2. What does a circuit breaker protect, and what does it cost?
3. How do you pick timeouts across a call chain?
4. What makes a post-incident review useful rather than blaming?

## Reading

### Start here

- [Circuit breaker (Martin Fowler)](https://martinfowler.com/bliki/CircuitBreaker.html): The pattern explained. _Covers: M4, circuit breakers_
- [Using load shedding to avoid overload (AWS Builders' Library)](https://aws.amazon.com/builders-library/using-load-shedding-to-avoid-overload/): Backpressure and shedding. _Covers: M4, load shedding_
- [Postmortem culture (Google SRE book)](https://sre.google/sre-book/postmortem-culture/): For the game-day write-up. _Covers: M5, post-incident review_
- [Timeouts, retries and backoff with jitter (AWS Builders' Library)](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/): The best short read on retries. _Covers: M4, timeouts, retries_
- [Principles of Chaos Engineering](https://principlesofchaos.org): One page of principles. _Covers: M2, M5, chaos principles_

### Go deeper

- [Release It!, 2nd ed. (Michael Nygard)](https://pragprog.com/titles/mnee2/release-it-second-edition/): Stability patterns and anti-patterns. _Covers: M4, stability patterns_

### Tools and docs

- [Polly](https://www.pollydocs.org): Resilience library for .NET. _Covers: M4, .NET resilience_
- [Grafana k6](https://grafana.com/docs/k6/latest/): Scripting and thresholds. _Covers: M1, load testing_
- [Toxiproxy](https://github.com/Shopify/toxiproxy): TCP fault injection. _Covers: M2, fault injection_
- [Chaos Mesh](https://chaos-mesh.org/docs/): Kubernetes fault injection. _Covers: M2, Kubernetes faults_
- [Resilience4j](https://resilience4j.readme.io): JVM resilience library. _Covers: M4, JVM resilience_

Learning path: Architect's track (previous: tenant, next: iac).

Repo conventions: see conventions.md.
