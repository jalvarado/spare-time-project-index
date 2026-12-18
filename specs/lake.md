# Local lakehouse on open table formats

- **id:** `lake` · **spec:** 1.2
- **Area:** Data engineering · **Level:** Starter · **Time:** 2 weekends · **Cost:** $0
- **Technologies:** DuckDB, Apache Iceberg, DuckLake, Garage / SeaweedFS, PyIceberg, Trino

Land NYC taxi or GitHub Archive data in an S3-compatible store as Iceberg tables and query it from several engines.

## Why

Open table formats (Iceberg, Delta, DuckLake) are now the default storage layer for analytics. Building a lakehouse on your laptop shows what the format actually does: snapshots, schema evolution and the separation of storage from the engines that query it.

## Goals and rubric

_Exceeded requires Met. Goals and done-when items marked “needs a real run” are rated Partial (pending run) at most until their output is committed at evidence level run. Full rating rules are on the repo conventions page._

### G1. Load a year of NYC taxi trips into Iceberg tables in an S3-compatible object store (needs a real run)

- **Evidence:** scripts/load.py; results/lake/DATE-load.json with row counts per month and snapshot ids
- **Partial:** Local disk only, or fewer than 12 months
- **Met:** 12 months in an S3-compatible store behind a SQL or REST catalog
- **Exceeded:** Idempotent reloads (re-running a month doesn't duplicate rows) and a compaction step

### G2. Use time travel, schema evolution and partition evolution on purpose (needs a real run)

- **Evidence:** scripts/evolve.py; results/lake/DATE-evolution.md with each query and its output
- **Partial:** One of the three features shown
- **Met:** Time travel, a schema change and a partition change, each with output
- **Exceeded:** A bad write rolled back as well

### G3. Query the same tables from DuckDB and Trino (or Spark) (needs a real run)

- **Evidence:** queries/ per engine; results/lake/DATE-engines.csv
- **Partial:** One engine
- **Met:** Two engines read the same table and return the same results
- **Exceeded:** Three engines, with timings and plans

### G4. Compare Iceberg with DuckLake on setup effort and query speed (needs a real run)

- **Evidence:** docs/adr/ on the format choice; results/lake/DATE-format-compare.csv
- **Partial:** Qualitative notes only
- **Met:** Setup steps and query timings compared
- **Exceeded:** Concurrent writers compared too

## Learning goals

- Table formats: snapshots, time travel, schema evolution
- Partitioning and file sizing
- Separating storage from compute

## Milestones

### M1. Files first

Download monthly Parquet files and query them directly with DuckDB to get a feel for the data.

**Finished when:** results/lake/DATE-raw-counts.csv lists DuckDB row counts per month over the raw Parquet.

### M2. Iceberg on local disk

PyIceberg with a SQLite catalog; append month by month; inspect the metadata files.

**Finished when:** results/lake/DATE-load.json shows an Iceberg table with two or more snapshots, plus a listing of its metadata files.

### M3. Object storage

Move the warehouse to Garage, SeaweedFS or MinIO, behind a catalog (keep the SQL catalog, or try a REST catalog).

**Finished when:** The warehouse in config points at object storage behind a catalog, and results/lake/DATE-load.json lists 12 months.

### M4. Engines and formats

Query from DuckDB and Trino; compare plans and timings. Load the same months into DuckLake and compare setup effort and query speed with Iceberg.

**Finished when:** results/lake/DATE-engines.csv shows a second engine reading the same table, and results/lake/DATE-format-compare.csv compares Iceberg with DuckLake.

### M5. Evolve

Add a column, change partitioning from month to day, roll back a bad write with time travel.

**Finished when:** results/lake/DATE-evolution.md shows a new column, a partition change and a rollback, each with its query and output.

## Getting started

**Set up the repo.** Start from the shared folder structure, then follow the guide's steps inside it. Clone any other tool's repo (Langfuse, Marquez and so on) outside your project folder.

Open the project's guide on https://jalvarado.github.io/spare-time-project-index/ and choose “Download starter files”. Unzip the file and run git init inside the new folder.

Or, with Node, run this from a clone of https://github.com/jalvarado/spare-time-project-index. It makes the same files:

```bash
node tools/new-project.js lake ../lake-project
cd ../lake-project && git init
```

1. Download a month of trips (about 50 MB).

```
mkdir -p data/raw && curl -L -o data/raw/yellow_2024-01.parquet \
  https://d37ci6vzurbjkk.cloudfront.net/trip-data/yellow_tripdata_2024-01.parquet
```

2. Install PyIceberg with the SQLite catalog, plus DuckDB.

```
uv init
uv add "pyiceberg[sql-sqlite,pyarrow]" duckdb
```

3. Create a catalog and an Iceberg table, and append the file.

```
import os, pyarrow.parquet as pq
os.environ["PYICEBERG_DOWNCAST_NS_TIMESTAMP_TO_US_ON_WRITE"] = "true"  # Iceberg v2 stores microseconds
from pyiceberg.catalog.sql import SqlCatalog

os.makedirs("warehouse", exist_ok=True)
cat = SqlCatalog("local", uri="sqlite:///warehouse/catalog.db",
                 warehouse=f"file://{os.path.abspath('warehouse')}")
cat.create_namespace_if_not_exists("nyc")
df = pq.read_table("data/raw/yellow_2024-01.parquet")
tbl = cat.create_table_if_not_exists("nyc.trips", schema=df.schema)
tbl.append(df)
print(tbl.inspect.snapshots())
```

4. Try DuckLake for comparison, straight from the DuckDB CLI.

```
INSTALL ducklake;
ATTACH 'ducklake:meta.ducklake' AS lake (DATA_PATH 'lake_data/');
CREATE TABLE lake.trips AS SELECT * FROM 'data/raw/*.parquet';
SELECT * FROM lake.snapshots();
```

**Stretch:** Run the same query in DuckDB, Trino and Spark and compare plans.

## Done when

- **D1.** You can query the table as it was before yesterday's load _(needs a real run)_  
  _Evidence:_ results/lake/ evolution file with a query by snapshot id or timestamp and its output
- **D2.** Two engines read the same table without copying data _(needs a real run)_  
  _Evidence:_ results/lake/DATE-engines.csv with matching row counts or checksums from two engines reading the same table
- **D3.** You can explain what a manifest file is  
  _Evidence:_ README section explaining manifests, with a listing of the table's real metadata files

## Pitfalls and misconceptions

- **Nanosecond timestamps.** Symptom in code: UnsupportedPyArrowTypeException on timestamp[ns] during append
- **Many tiny files.** Symptom in code: One small append per day, slow scans and no compaction
- **Relative warehouse paths.** Symptom in code: warehouse=file://warehouse without an absolute path; other directories can't find the files
- **Data committed to Git.** Symptom in code: data/raw/*.parquet tracked instead of ignored with a download script

## Check your understanding

1. What's the difference between a manifest list and a manifest file?
2. How does partition evolution avoid rewriting old data?
3. Why can two engines safely read the same table?
4. What do you give up when you expire snapshots?

## Reading

### Start here

- [Lakehouse paper (Armbrust et al., CIDR 2021)](https://www.cidrdb.org/cidr2021/papers/cidr2021_paper17.pdf): Why warehouses moved onto open formats. _Covers: M2, lakehouse concept_
- [Apache Iceberg docs](https://iceberg.apache.org/docs/latest/): Read the table spec overview and 'evolution' pages. _Covers: M2, M5, evolution, time travel_

### Go deeper

- [Iceberg table spec](https://iceberg.apache.org/spec/): Metadata, manifests and snapshots in detail. _Covers: M2, manifests, snapshots_
- [DuckLake](https://ducklake.select): A format that keeps metadata in a SQL database. _Covers: M5, format comparison_

### Tools and docs

- [SeaweedFS](https://github.com/seaweedfs/seaweedfs): Alternative S3-compatible store. _Covers: M3, object storage_
- [Lakekeeper](https://github.com/lakekeeper/lakekeeper): Iceberg REST catalog for the object-storage milestone. _Covers: M3, REST catalog_
- [Iceberg Spark quickstart](https://iceberg.apache.org/spark-quickstart/): For the Spark engine comparison. _Covers: M4, Spark engine_
- [PyIceberg](https://py.iceberg.apache.org): Python client and catalogs. _Covers: M2, M5, Python client_
- [DuckDB docs](https://duckdb.org/docs/): Iceberg and DuckLake extensions. _Covers: M1, M4, DuckDB engine_
- [Trino](https://trino.io/docs/current/): Iceberg connector. _Covers: M4, Trino engine_
- [Garage](https://garagehq.deuxfleurs.fr): Lightweight self-hosted S3 store. _Covers: M3, object storage_
- [NYC TLC trip records](https://www.nyc.gov/site/tlc/about/tlc-trip-record-data.page): The dataset. _Covers: M1, dataset_

Learning path: Modern data platform (previous: bench, next: elt).

Repo conventions: see conventions.md.
