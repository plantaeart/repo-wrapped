---
code: S-RW-JOB-001
title: "A job runs an analysis in the background and exposes its state"
type: JOB
status: implemented
summary: "Starting a job returns an id at once; the job moves queued, running, then succeeded, failed or cancelled, and is kept for a limited time."
refs:
  - AGENTS.md
related:
  - S-RW-ANALYSIS-001
  - S-RW-PROVIDER-001
  - S-RW-DOMAIN-003
  - S-RW-JOB-005
  - S-RW-JOB-006
tests:
  - T-RW-GO-086
  - T-RW-GO-087
  - T-RW-GO-088
  - T-RW-GO-089
  - T-RW-GO-090
  - T-RW-GO-091
  - T-RW-GO-209
  - T-RW-GO-213
  - T-RW-GO-092
---

## Intent

Fetching and analysing takes seconds to minutes. A job owns its goroutine and its own context (never the request's), publishes stage progress, and ends in exactly one terminal state.

## Rules

- R1 When a job is started, the system shall return its id before any provider call is made and put the job in `queued`.
- R2 When a job runs, it shall pass through the stages resolving, repository, commits, pull requests, languages and analysing, publishing a progress event for each stage.
- R3 When the analysis succeeds, the job shall be `succeeded` and hold the `Wrapped`.
- R4 If a provider or analysis error occurs, the job shall be `failed` and hold the error code (the same code the API uses for that error).
- R5 If the number of running jobs equals the limit, starting another shall fail with `ErrCapacity`.
- R6 When a job is read after the retention time, the store shall report it as not found, whether or not another job was created since.
- R7 If the request period is reversed or ends after today, starting the job shall fail with `ErrInvalidPeriod` before any job is created (S-RW-DOMAIN-003).
- R8 If the request has a period and it holds no commit, the job shall be `failed` with code `wrapped.empty`.

## Invariants

- I1 A job reaches exactly one terminal state and never leaves it.

## Acceptance

- A1 (R1) Given a blocking fake provider, When a job is started, Then the id is returned and the job is `queued` or `running`. [T-RW-GO-086]
- A2 (R2) Given fake adapters, When a job completes, Then its events list those stages in order. [T-RW-GO-087]
- A3 (R3) Given fake adapters with data, When the job ends, Then its status is `succeeded` and the result is set. [T-RW-GO-088]
- A4 (R4) Given a provider returning `ErrRepoNotFound` and a data set that yields no highlight, When each job ends, Then both are `failed`, with codes `repo.notFound` and `wrapped.empty`. [T-RW-GO-089]
- A5 (R5) Given a limit of 2 and two blocked jobs, When a third is started, Then `ErrCapacity` is returned. [T-RW-GO-090]
- A6 (R6) Given a clock moved past the retention and no job created since, When the job is read, Then `ErrJobNotFound` is returned. [T-RW-GO-091]
- A7 (I1) Given a succeeded job, When a cancel and an error are applied, Then the status stays `succeeded`. [T-RW-GO-092]
- A8 (R7) Given a `from` after `to` and a `to` in the future, When a job is started, Then `ErrInvalidPeriod` is returned and no job exists. [T-RW-GO-209]
- A9 (R8) Given a period in which the history has no commit, When the job ends, Then it is `failed` with code `wrapped.empty`. [T-RW-GO-213]

## Out of scope

- Persistence across restarts.
