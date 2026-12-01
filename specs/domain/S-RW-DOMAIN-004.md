---
code: S-RW-DOMAIN-004
title: A repository commit history is kept locally between runs
type: DOMAIN
status: implemented
summary: A SQLite store behind the HistoryStore port keeps each repository's commits newest first, and survives a restart.
refs:
  - backend/internal/domain/stored_history.go
  - backend/internal/port/history_store.go
  - backend/internal/adapter/sqlite/history_store.go
  - backend/internal/adapter/sqlite/schema.go
related:
  - S-RW-JOB-006
tests:
  - T-RW-GO-310
  - T-RW-GO-311
  - T-RW-GO-312
  - T-RW-GO-313
  - T-RW-GO-314
  - T-RW-GO-315
  - T-RW-GO-326
  - T-RW-GO-327
---

## Intent

Fetching a long history from GitHub is slow, so the commits of public repositories are stored in a local file and only the newer ones are fetched later. This is the contract of that store (a `StoredHistory` per repository key, the port `HistoryStore`) and of its SQLite adapter; when and how the jobs use it is S-RW-JOB-006.

## Rules

- R1 When a history is saved and the store is reopened, the system shall load it back newest commit first with every commit field, the coverage and the sync time.
- R2 When a repository was never saved, the store shall report it not found; when it was saved with no commit, it shall report it found and empty.
- R3 When commits are appended, the system shall add only those not stored yet (newer or older than the stored ones), keep the union newest first and set the coverage and the sync time it is given.
- R4 When several appends of overlapping commits run at the same time, the store shall hold each commit once.
- R5 When a history is saved, the system shall replace the whole history of that repository and leave the other repositories untouched.
- R6 When the data directory does not exist, the store shall create it.
- R7 When the database file was written with another schema version, the store shall discard its content and start empty, since it is only a cache.

## Invariants

- I1 A write is one step: no reader or later run ever sees half of a save or an append.

## Acceptance

- A1 (R1) Given a saved history with a coverage start and one saved with none, When the store is closed and reopened, Then the commits come back newest first with all their fields, the coverage (start or none) and the sync time. [T-RW-GO-310]
- A2 (R2) Given an unknown key and a key saved empty, When each is loaded, Then the first is not found and the second is found without commits. [T-RW-GO-311]
- A3 (R3) Given a stored history, When overlapping newer commits are appended twice, Then the result is the union newest first, the second append changes nothing but the sync time, and the coverage is the one given. [T-RW-GO-312]
- A4 (R4, I1) Given several goroutines appending overlapping commits, When they finish, Then no commit is stored twice. [T-RW-GO-313]
- A5 (R5) Given two repositories, When one is saved again with other commits, Then it holds exactly those and the other one is unchanged. [T-RW-GO-314]
- A6 (R6) Given a nested directory that does not exist, When the store opens and saves, Then the directory and the database file exist. [T-RW-GO-315]
- A7 (R3) Given a stored history, When older overlapping commits are appended twice with an earlier coverage, Then the union is newest first without duplicates and the coverage moved back. [T-RW-GO-326]
- A8 (R7) Given a database file with an older schema holding a repository, When the store opens it, Then the repository is not found and a new one can be saved. [T-RW-GO-327]

## Decisions

- D1 The store is a single local file in the data directory (`RW_DATA_DIR`, S-RW-API-001), with concurrent access made safe by the database itself. Why: no server to run, and the Docker image mounts one volume.

## Out of scope

- Removing old repositories from the store; storing commits fetched with a caller's token (S-RW-JOB-006).
