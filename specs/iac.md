# Cost-capped cloud deploy with IaC

- **id:** `iac` · **spec:** 1.2
- **Area:** Platform & ops · **Level:** Starter · **Time:** 1–2 weekends · **Cost:** $0–15 a month
- **Technologies:** OpenTofu / Terraform, GitHub Actions, Cloud Run / Lambda, AWS Budgets, Docker

Deploy one finished project to a real cloud with infrastructure as code, CI/CD and budget alarms that stop surprises.

## Why

Deploying to a real cloud with infrastructure as code, keyless CI and budget guardrails is a baseline skill, and doing it on a tight budget teaches cost awareness that many engineers lack.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. A budget alert (and ideally an action) set up before anything else (needs a real run)

- **Evidence:** Budget as code in infra/ (google_billing_budget or aws_budgets_budget) or, if created by hand, a CLI export in results/cost/DATE-budget.json; docs/adr on cost limits
- **Partial:** Budget planned, not created
- **Met:** Budget with alerts at 50, 80 and 100% exists before the first deploy
- **Exceeded:** Automated action (such as disabling billing or scaling to zero) on breach

### G2. One finished project deployed to a serverless container platform with OpenTofu or Terraform (needs a real run)

- **Evidence:** infra/ modules; results/runs/DATE-apply.log; app reachable
- **Partial:** Deployed by hand
- **Met:** Service deployed by OpenTofu or Terraform from the repo
- **Exceeded:** Modules with variables, outputs and tests

### G3. Separate dev and prod environments from the same modules, with remote state (needs a real run)

- **Evidence:** Remote state backend config; envs/dev and envs/prod variables
- **Partial:** One environment
- **Met:** Dev and prod from the same modules with remote state and locking
- **Exceeded:** Promotion from dev to prod automated

### G4. GitHub Actions deploying through OIDC, with no long-lived cloud keys (needs a real run)

- **Evidence:** .github/workflows/deploy.yml with OIDC; no keys in repository secrets
- **Partial:** CI uses stored keys
- **Met:** Plan on pull request, apply on merge, via OIDC only
- **Exceeded:** Policy checks block risky plans

## Learning goals

- IaC modules, state and environments
- CI/CD with OIDC instead of long-lived keys
- Cost governance and free-tier limits

## Milestones

### M1. Guardrails

Account setup, MFA, a $20 budget with alerts at 50%, 80% and 100%.

**Finished when:** Budget alerts at 50, 80 and 100% exist as code in infra/ or as a CLI export in results/cost/.

### M2. First apply

A container service plus registry in one module; deploy by hand.

**Finished when:** results/runs/DATE-apply.log shows a first apply from the repo, and the service URL answers.

### M3. Environments

Remote state, dev and prod variable files, outputs.

**Finished when:** envs/dev and envs/prod use the same modules, with a remote state backend and locking configured.

### M4. CI/CD

OIDC trust between GitHub and the cloud; plan on pull request, apply on merge.

**Finished when:** results/runs/ holds a CI plan log from a pull request and an apply log from a merge, both authenticated through OIDC.

### M5. Policy

Checkov or OPA checks on every plan; tear-down command documented.

**Finished when:** A Checkov or OPA step runs on every plan in CI, and README documents the tear-down command.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js iac ../iac-project
cd ../iac-project && git init
```

1. Create the budget alert first, in your cloud console's billing section.

2. Install OpenTofu and initialise a project.

```
brew install opentofu   # or see opentofu.org/docs/intro/install
mkdir infra && cd infra && tofu init
```

3. Describe the service. Example for Google Cloud Run (Lambda or App Runner on AWS work too).

```
resource "google_cloud_run_v2_service" "app" {
  name     = "rag-notes"
  location = "europe-west1"
  deletion_protection = false  # otherwise tofu destroy refuses
  template {
    containers { image = var.image }
    scaling { max_instance_count = 2 }
  }
}
```

4. Plan, apply and check cost the next day.

```
tofu plan -out plan.bin
tofu apply plan.bin
```

5. Replace any access keys in CI with GitHub's OIDC provider before the first automated deploy (on Google Cloud: Workload Identity Federation through google-github-actions/auth).

**Stretch:** Add policy checks (Checkov or OPA) to the pipeline.

## Done when

- **D1.** The monthly bill is predictable and under your budget _(needs a real run)_  
  _Evidence:_ results/cost/ monthly cost export (CLI or billing export) showing spend under budget
- **D2.** Merging to main deploys with no stored cloud keys _(needs a real run)_  
  _Evidence:_ .github/workflows/deploy.yml with permissions id-token: write and no secrets.* cloud keys; results/runs/ log of a deploy on merge
- **D3.** tofu destroy removes everything cleanly _(needs a real run)_  
  _Evidence:_ results/runs/DATE-destroy.log with nothing left behind

## Pitfalls and misconceptions

- **State committed to Git.** Symptom in code: terraform.tfstate in the repo
- **Long-lived keys in CI.** Symptom in code: Cloud access keys stored as repository secrets
- **Destroy blocked by protection.** Symptom in code: google_cloud_run_v2_service without deletion_protection = false; destroy fails
- **Unbounded scaling.** Symptom in code: No max instance count on the service
- **OIDC trust that's too broad.** Symptom in code: The trust condition doesn't pin the repository and branch (sub claim or attribute condition), so any workflow in the org can deploy

## Check your understanding

1. Why must state be stored remotely with locking?
2. How does OIDC remove the need for stored cloud keys?
3. What can a budget alert not protect you from?
4. How do you keep dev and prod from drifting apart?

## Reading

### Start here

- [OpenTofu docs](https://opentofu.org/docs/): Language, state and modules. _Covers: M2, M3, IaC language, state_
- [Terraform tutorials](https://developer.hashicorp.com/terraform/tutorials): Hands-on tutorials that apply to OpenTofu too. _Covers: M2, M3, hands-on_

### Go deeper

- [Security hardening with OpenID Connect (GitHub)](https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/about-security-hardening-with-openid-connect): Keyless deploys from Actions. _Covers: M4, keyless CI_

### Tools and docs

- [google_cloud_run_v2_service resource](https://registry.terraform.io/providers/hashicorp/google/latest/docs/resources/cloud_run_v2_service): Arguments used in the example. _Covers: M2, Cloud Run resource_
- [Google Cloud budgets](https://cloud.google.com/billing/docs/how-to/budgets): Budget alerts if you deploy to GCP. _Covers: M1, budgets_
- [google-github-actions/auth](https://github.com/google-github-actions/auth): Keyless deploys from Actions to GCP. _Covers: M4, GCP OIDC_
- [Conftest (OPA)](https://www.conftest.dev): Policy checks on plans. _Covers: M5, policy_
- [AWS Budgets](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html): Budgets and alerts. _Covers: M1, budgets_
- [Google Cloud Run](https://cloud.google.com/run/docs): Serverless containers. _Covers: M2, serverless containers_
- [AWS Free Tier](https://aws.amazon.com/free/): What's free and for how long. _Covers: M1, free tier_
- [Checkov](https://www.checkov.io): Policy checks for IaC. _Covers: M5, policy_

Learning path: Architect's track (previous: chaos, next: none).

Repo conventions: see conventions.md.
