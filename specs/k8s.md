# GitOps Kubernetes platform at home

- **id:** `k8s` · **spec:** 1.2
- **Area:** Platform & ops · **Level:** Intermediate · **Time:** 2–3 weekends · **Cost:** $0 local, ~$10–25 on a cheap VPS
- **Technologies:** k3s / kind, Argo CD, Helm, cert-manager, Sealed Secrets

Run your other projects on a small cluster where everything is declared in Git and deployed automatically.

## Why

GitOps (desired state in Git, reconciled automatically) is how most teams run Kubernetes now. Running your own small platform gives you a place to deploy every other project and teaches the operating model.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. A local cluster (kind or k3d) or a single-node k3s on a cheap VPS (needs a real run)

- **Evidence:** Cluster creation script or config (kind.yaml, k3s install notes); README How to run
- **Partial:** Cluster created by hand, no script
- **Met:** Cluster created from a script in the repo
- **Exceeded:** Also reproducible on a VPS

### G2. Argo CD deploying everything from a Git repo, including Argo CD itself (needs a real run)

- **Evidence:** platform/ repo layout; app-of-apps manifests; Argo CD managing itself
- **Partial:** Some apps applied by hand
- **Met:** Everything, including Argo CD, managed from Git
- **Exceeded:** Sync waves and health checks configured

### G3. TLS with cert-manager and secrets in Git with Sealed Secrets (needs a real run)

- **Evidence:** cert-manager issuer; SealedSecret manifests, and no kind: Secret manifests in the repo
- **Partial:** TLS or secrets, not both
- **Met:** TLS certificates issued and every secret sealed
- **Exceeded:** Secret scanning blocks plain-text secrets in CI

### G4. A golden-path template that turns a new repo into a running app with one pull request (needs a real run)

- **Evidence:** templates/ golden-path chart or ApplicationSet; README guide; a pull request that added an app
- **Partial:** Template exists, unused
- **Met:** A new app deployed from one pull request using the template
- **Exceeded:** Preview environments per pull request

## Learning goals

- GitOps and declarative operations
- Secrets and certificate handling
- Platform thinking: golden paths for apps

## Milestones

### M1. Cluster

kind locally; optionally k3s on a VPS later.

**Finished when:** scripts/create-cluster.sh (or kind.yaml) creates the cluster, and README How to run uses it.

### M2. Argo CD

Install, then the app-of-apps pattern pointing at your platform repo.

**Finished when:** platform/ holds the app-of-apps, and results/runs/ shows argocd app list with every app Synced.

### M3. Platform pieces

Gateway API with a controller such as Envoy Gateway or Traefik (ingress-nginx has been retired), cert-manager, Sealed Secrets, metrics-server, all via Argo CD.

**Finished when:** results/runs/ shows the Gateway, cert-manager and Sealed Secrets apps Healthy, with an issued certificate.

### M4. Apps

Deploy two of your other projects with Helm or Kustomize (a sample app such as podinfo stands in if none is ready).

**Finished when:** Two apps (two of your projects, or a sample app such as podinfo) deploy from Git and show Healthy in results/runs/.

### M5. Golden path

A template chart and a short doc; preview environments per pull request as a stretch.

**Finished when:** templates/ holds the golden-path chart, and a pull request that used it is linked in PROGRESS.md.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js k8s ../k8s-project
cd ../k8s-project && git init
```

1. Create a cluster.

```
kind create cluster --name lab
```

2. Install Argo CD.

```
kubectl create namespace argocd
kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml
```

3. Get the admin password and open the UI at https://localhost:8080.

```
kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath="{.data.password}" | base64 -d; echo
kubectl port-forward svc/argocd-server -n argocd 8080:443
```

4. Create a platform Git repo with an apps/ folder and one Application manifest pointing at it (app of apps).

**Stretch:** Add preview environments per pull request.

## Done when

- **D1.** Deleting the cluster and re-bootstrapping restores everything from Git _(needs a real run)_  
  _Evidence:_ results/runs/DATE-rebuild.md: cluster deleted, bootstrap command, and the time until every Argo CD app is Healthy and Synced (target under 15 minutes)
- **D2.** No plain-text secrets in the repo  
  _Evidence:_ No kind: Secret manifests in the repo, and a gitleaks (or similar) report in results/runs/ with no findings
- **D3.** A new app goes live with one pull request _(needs a real run)_  
  _Evidence:_ The pull request that added an app, linked in PROGRESS.md, and a results/runs/ Argo CD status showing the new app Healthy

## Pitfalls and misconceptions

- **kubectl apply outside Git.** Symptom in code: Resources in the cluster with no manifest in the repo; drift in Argo CD
- **Secrets base64 encoded and committed.** Symptom in code: kind: Secret manifests in the repo
- **Losing the Sealed Secrets key.** Symptom in code: No backup of the controller key; secrets unreadable after rebuild
- **Using retired ingress-nginx.** Symptom in code: New Ingress resources for ingress-nginx instead of Gateway API

## Check your understanding

1. What makes a deployment GitOps rather than CI-driven?
2. How does Sealed Secrets keep secrets safe in a public repo?
3. What's the app-of-apps pattern for?
4. What should a golden path include, and what should it leave to teams?

## Reading

### Start here

- [OpenGitOps principles](https://opengitops.dev): The four principles, briefly. _Covers: M2, GitOps principles_
- [Argo CD docs](https://argo-cd.readthedocs.io): Getting started and app-of-apps. _Covers: M2, Argo CD_

### Go deeper

- [Kubernetes The Hard Way](https://github.com/kelseyhightower/kubernetes-the-hard-way): Build a cluster by hand to see the parts. _Covers: M1, cluster internals_
- [CNCF platforms white paper](https://tag-app-delivery.cncf.io/whitepapers/platforms/): What a platform is for. _Covers: M5, platform thinking_

### Tools and docs

- [Helm](https://helm.sh/docs/): Packaging apps for the cluster. _Covers: M4, M5, packaging_
- [Gateway API](https://gateway-api.sigs.k8s.io): The successor to Ingress. _Covers: M3, traffic routing_
- [Argo CD cluster bootstrapping (app of apps)](https://argo-cd.readthedocs.io/en/stable/operator-manual/cluster-bootstrapping/): The app-of-apps pattern. _Covers: M2, app of apps_
- [Argo CD pull request generator](https://argo-cd.readthedocs.io/en/stable/operator-manual/applicationset/Generators-Pull-Request/): Preview environments per PR. _Covers: M5, preview environments_
- [kind](https://kind.sigs.k8s.io): Kubernetes in Docker. _Covers: M1, local cluster_
- [k3s](https://docs.k3s.io): Lightweight Kubernetes for a VPS. _Covers: M1, VPS cluster_
- [cert-manager](https://cert-manager.io/docs/): Certificates. _Covers: M3, certificates_
- [Sealed Secrets](https://github.com/bitnami/sealed-secrets): Encrypted secrets in Git. _Covers: M3, secrets_

Repo conventions: see conventions.md.
