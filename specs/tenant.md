# Multi-tenant SaaS skeleton

- **id:** `tenant` · **spec:** 1.2
- **Area:** Software architecture · **Level:** Advanced · **Time:** 3–4 weekends · **Cost:** $0
- **Technologies:** Postgres row-level security, Keycloak / Zitadel, OIDC, Redis rate limiting, OpenFGA

A small B2B app with tenant isolation, SSO, roles and per-tenant rate limits, built to the standard you'd ship.

## Why

Multi-tenancy decisions (isolation model, auth, limits) are expensive to change later and come up in almost every B2B system. Building a skeleton properly teaches security boundaries you can reuse.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. Tenant isolation enforced in the database with Postgres row-level security

- **Evidence:** Migrations enabling and forcing RLS; app role without bypass; tests/test_isolation.py
- **Partial:** RLS on some tables
- **Met:** Every tenant table has RLS, the app role can't bypass it, and tests prove isolation
- **Exceeded:** Isolation tests generated for every table automatically

### G2. Single sign-on through OIDC with Keycloak or Zitadel, with tenant and roles in the token

- **Evidence:** Realm export in auth/ (no secrets); token mapper config; tests/test_auth.py for the middleware
- **Partial:** Login works, tenant not in token
- **Met:** Tenant and roles come from the token into request context
- **Exceeded:** Multiple identity providers per tenant

### G3. Fine-grained permissions with OpenFGA (relationship-based access)

- **Evidence:** OpenFGA model in authz/; tests/test_authz.py for check calls; README examples
- **Partial:** Model written but not enforced
- **Met:** Every protected endpoint checks OpenFGA, tested
- **Exceeded:** Relationship changes audited

### G4. Per-tenant rate limits and a usage meter (needs a real run)

- **Evidence:** Rate limiter code; usage table; results/runs/DATE-noisy-tenant.md load test
- **Partial:** Limits without metering
- **Met:** Per-tenant limits and daily usage counts
- **Exceeded:** Limits configurable per plan

## Learning goals

- Tenancy models: shared, schema, database
- AuthN vs AuthZ, relationship-based access
- Noisy-neighbour protection

## Milestones

### M1. Choose a model

ADR comparing shared tables, schema per tenant and database per tenant; start with shared tables plus RLS.

**Finished when:** docs/adr/0001 compares the three tenancy models and picks one.

### M2. RLS

Every query runs as a non-owner role with app.tenant_id set per request; test that cross-tenant reads return nothing.

**Finished when:** tests/test_isolation.py passes, connecting as the non-owner app role.

### M3. Auth

OIDC login; map the token's tenant and roles into the request context.

**Finished when:** tests/test_auth.py shows tenant and roles from a token reaching the request context.

### M4. Authorization

OpenFGA model for projects, members and viewers.

**Finished when:** tests/test_authz.py shows every protected endpoint calling OpenFGA.

### M5. Limits and metering

Token-bucket limits per tenant in Redis; count usage per tenant per day.

**Finished when:** results/runs/DATE-noisy-tenant.md shows limits holding under load, and the usage table has daily counts.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js tenant ../tenant-project
cd ../tenant-project && git init
```

1. Enable row-level security on tenant tables. Use a role that is neither superuser nor table owner, because those bypass RLS by default.

```
CREATE TABLE projects (id uuid PRIMARY KEY, tenant_id uuid NOT NULL, name text);
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON projects
  USING (tenant_id = current_setting('app.tenant_id', true)::uuid);  -- unset tenant: no rows, not an error
ALTER TABLE projects FORCE ROW LEVEL SECURITY;  -- applies to the table owner too
CREATE ROLE app LOGIN PASSWORD 'app';
GRANT SELECT, INSERT, UPDATE, DELETE ON projects TO app;
```

2. Set the tenant for each request inside its transaction.

```
BEGIN;
SELECT set_config('app.tenant_id', '7f0c...', true);
SELECT * FROM projects;  -- only this tenant's rows
COMMIT;
```

3. Run Keycloak for login.

```
docker run -d -p 8080:8080 -e KC_BOOTSTRAP_ADMIN_USERNAME=admin \
  -e KC_BOOTSTRAP_ADMIN_PASSWORD=admin quay.io/keycloak/keycloak:latest start-dev
```

4. Run OpenFGA on other ports and write your first authorization model in its playground.

```
docker run -d -p 8081:8080 -p 3001:3000 openfga/openfga run
```

5. Write a test that logs in as tenant A and tries to read tenant B's data through every endpoint.

**Stretch:** Add per-tenant usage metering and a billing export.

## Done when

- **D1.** A cross-tenant test suite passes against every endpoint  
  _Evidence:_ tests/test_isolation.py covering every endpoint, passing
- **D2.** Removing a user's relationship in OpenFGA removes their access immediately  
  _Evidence:_ tests/test_authz.py removing a relationship and asserting access denied on the next request
- **D3.** One noisy tenant can't slow down the others _(needs a real run)_  
  _Evidence:_ results/runs/ noisy-tenant load test showing other tenants' p95 latency within 20% of their baseline

## Pitfalls and misconceptions

- **Testing as a superuser.** Symptom in code: Tests connect as postgres, which bypasses RLS, so isolation tests pass trivially
- **Tenant id from the request body.** Symptom in code: tenant_id read from JSON input instead of the verified token
- **Tenant setting leaking between requests.** Symptom in code: set_config(..., false) on pooled connections
- **Authorization only in the UI.** Symptom in code: Buttons hidden but API endpoints unchecked
- **RLS that only filters reads.** Symptom in code: Policies created FOR SELECT only, or an INSERT/UPDATE policy with a loose WITH CHECK, so a request can write rows with another tenant's id

## Check your understanding

1. What are the trade-offs between shared tables, schema per tenant and database per tenant?
2. Why must the tenant come from the token, not the request?
3. How does relationship-based access differ from role-based access?
4. How do you stop one tenant's traffic from hurting others?

## Reading

### Start here

- [Silo, pool and bridge models (AWS SaaS Lens)](https://docs.aws.amazon.com/wellarchitected/latest/saas-lens/silo-pool-and-bridge-models.html): The three tenancy models and when each fits. _Covers: M1, tenancy models_
- [Row security policies (Postgres docs)](https://www.postgresql.org/docs/current/ddl-rowsecurity.html): RLS details and pitfalls. _Covers: M2, row-level security_

### Go deeper

- [Zanzibar: Google's authorization system](https://research.google/pubs/zanzibar-googles-consistent-global-authorization-system/): The model behind OpenFGA. _Covers: M4, relationship-based access_
- [OAuth 2.0 Simplified](https://www.oauth.com): Flows, tokens and PKCE. _Covers: M3, OAuth and OIDC_

### Tools and docs

- [Zitadel](https://zitadel.com/docs): Alternative identity provider. _Covers: M3, identity provider_
- [Scaling your API with rate limiters (Stripe)](https://stripe.com/blog/rate-limiters): Token buckets and load shedding per tenant. _Covers: M5, rate limiting_
- [Keycloak](https://www.keycloak.org/documentation): Realms, clients, token mappers. _Covers: M3, identity provider_
- [OpenFGA](https://openfga.dev/docs): Modelling and checks. _Covers: M4, authorization model_

Learning path: Architect's track (previous: temporal, next: chaos).

Repo conventions: see conventions.md.
