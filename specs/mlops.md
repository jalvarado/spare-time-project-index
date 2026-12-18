# Train, register, serve and watch a model

- **id:** `mlops` · **spec:** 1.2
- **Area:** ML engineering · **Level:** Intermediate · **Time:** 3 weekends · **Cost:** $0
- **Technologies:** Feast, MLflow, scikit-learn / LightGBM, BentoML / FastAPI, Evidently

An end-to-end tabular model (churn or demand forecast) with a feature store, registry, API and drift monitoring.

## Why

Most ML failures happen after training: features computed differently in production, models nobody can roll back, silent drift. Building the whole lifecycle once, small, makes those failure modes concrete.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. A tabular model (churn or demand) trained from features defined once in a feature store

- **Evidence:** feature_repo/ definitions; training script using get_historical_features; tests
- **Partial:** Features computed in pandas outside the store
- **Met:** The training set is built only from feature views
- **Exceeded:** Feature tests and a data-quality check on materialization

### G2. Experiments and models tracked in MLflow, with promotion between registry aliases (challenger to champion) (needs a real run)

- **Evidence:** results/mlflow/DATE-runs.csv export; registered model; promotion script
- **Partial:** Runs tracked but no registry
- **Met:** Models registered with aliases (such as champion and challenger) and a promotion script
- **Exceeded:** Promotion gated in code by a holdout comparison

### G3. An HTTP prediction service that reads online features

- **Evidence:** Service code; tests/test_predict.py with a fixture entity id
- **Partial:** Service takes raw features as input
- **Met:** Service fetches online features by entity id
- **Exceeded:** Latency measured and a shadow model supported

### G4. Drift reports comparing production inputs with training data, and a retraining trigger (needs a real run)

- **Evidence:** Drift reports in results/drift/; a scheduled job; trigger code
- **Partial:** Manual report only
- **Met:** Scheduled drift report and a trigger that starts retraining
- **Exceeded:** Alert routing and a documented drift threshold

## Learning goals

- Training/serving skew and point-in-time joins
- Model registry and promotion
- Data and prediction drift

## Milestones

### M1. Data and features

Pick a public dataset (Telco churn, UCI Online Retail). Define entities and feature views in Feast.

**Finished when:** feast apply succeeds on feature_repo/, and a training set from get_historical_features is saved with its row count in results/.

### M2. Train and track

LightGBM with MLflow autologging; compare runs; register the best model.

**Finished when:** results/mlflow/DATE-runs.csv lists the compared runs, and tests/test_promote.py covers the promotion script.

### M3. Serve

FastAPI or BentoML service that fetches online features and calls the registered model.

**Finished when:** tests/test_predict.py passes, calling the service with a fixture entity id.

### M4. Monitor

Log predictions; run Evidently drift reports on a schedule.

**Finished when:** results/drift/ holds a report generated on deliberately shifted data.

### M5. Close the loop

Retrain on drift and promote only if the new model beats the old one on a holdout.

**Finished when:** results/drift/DATE-simulated/ holds the report, the retraining run id and the logged promotion decision.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js mlops ../mlops-project
cd ../mlops-project && git init
```

1. Install the stack.

```
uv init
uv add mlflow feast lightgbm scikit-learn pandas evidently fastapi uvicorn
```

2. Start the MLflow UI in its own terminal (it keeps running).

```
uv run mlflow ui --port 5001
```

3. In a second terminal, create a Feast repo and register its example features.

```
uv run feast init features && cd features/feature_repo && uv run feast apply
```

4. Train with autologging and register the model.

```
import mlflow, lightgbm as lgb
from sklearn.metrics import roc_auc_score
mlflow.set_tracking_uri("http://localhost:5001")
mlflow.lightgbm.autolog()
with mlflow.start_run():
    model = lgb.LGBMClassifier(n_estimators=300).fit(X_train, y_train)
    mlflow.log_metric("test_auc", roc_auc_score(y_test, model.predict_proba(X_test)[:, 1]))
    mlflow.lightgbm.log_model(model, "model", registered_model_name="churn")
```

5. Build training sets with feast get_historical_features so the point-in-time join is handled for you, and materialize the same features to the online store for serving.

**Stretch:** Trigger retraining automatically from a Dagster sensor when drift crosses a threshold.

## Done when

- **D1.** Training and serving read features from the same definitions  
  _Evidence:_ No feature logic outside feature_repo/, plus a test comparing offline and online values for a sample entity
- **D2.** You can roll back to the previous model in one step _(needs a real run)_  
  _Evidence:_ Rollback script or flag, and a log of using it in results/runs/
- **D3.** A simulated drift event triggers retraining and a promotion decision _(needs a real run)_  
  _Evidence:_ results/drift/DATE-simulated/ with the report, the retraining run id and the promotion decision

## Pitfalls and misconceptions

- **Point-in-time leakage.** Symptom in code: Training joins the latest feature values rather than values as of each event
- **Serving re-implements features.** Symptom in code: Feature calculations duplicated in the API handler
- **Drift alerts with no action.** Symptom in code: Reports generated but no trigger code
- **Selecting and promoting on the same test set.** Symptom in code: One test split used for model selection and the final promotion check

## Check your understanding

1. What is training/serving skew, and how does a feature store reduce it?
2. Why serve by alias rather than by version number?
3. Inputs drifted but accuracy held. Should you retrain?
4. How would you test a rollback?

## Reading

### Start here

- [Rules of Machine Learning (Google)](https://developers.google.com/machine-learning/guides/rules-of-ml): 43 hard-won rules; read the first 20. _Covers: M1, M5, ML practices_
- [Hidden Technical Debt in ML Systems (Sculley et al.)](https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html): Why the model is the small box. _Covers: M1, M4, system design_

### Go deeper

- [Designing Machine Learning Systems (Chip Huyen)](https://www.oreilly.com/library/view/designing-machine-learning/9781098107956/): Book: data, features, deployment, monitoring. _Covers: M3, M4, deployment, monitoring_

### Tools and docs

- [LightGBM](https://lightgbm.readthedocs.io): The model library used in training. _Covers: M2, model training_
- [FastAPI](https://fastapi.tiangolo.com): Serving option for the prediction API. _Covers: M3, serving_
- [Telco customer churn dataset](https://www.kaggle.com/datasets/blastchar/telco-customer-churn): Suggested public dataset. _Covers: M1, dataset_
- [Feast](https://docs.feast.dev): Feature store concepts and quickstart. _Covers: M1, M3, feature store, point-in-time joins_
- [MLflow](https://mlflow.org/docs/latest/): Tracking and model registry. _Covers: M2, tracking, registry_
- [Evidently](https://github.com/evidentlyai/evidently): Drift and data-quality reports. _Covers: M4, drift_
- [BentoML](https://github.com/bentoml/BentoML): Model serving. _Covers: M3, serving_

Repo conventions: see conventions.md.
