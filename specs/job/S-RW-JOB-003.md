---
code: S-RW-JOB-003
title: "Cancelling a job stops its work, and shutdown cancels all jobs"
type: JOB
status: implemented
summary: "Cancelling a job cancels its context; a finished job is left untouched; server shutdown cancels every running job and waits for them."
refs:
  - AGENTS.md
related:
  - S-RW-JOB-001
tests:
  - T-RW-GO-093
  - T-RW-GO-094
  - T-RW-GO-095
  - T-RW-GO-096
---

## Intent

Leaving the page must free the provider budget. Cancellation flows through `context.Context` to the adapter.

## Rules

- R1 When a running job is cancelled, the system shall cancel its context and set it `cancelled`.
- R2 When a finished job is cancelled, the system shall leave its state unchanged and report no error.
- R3 If the job id does not exist, cancelling shall return `ErrJobNotFound`.
- R4 When the server shuts down, the system shall cancel every running job and wait for them for at most the shutdown timeout.

## Acceptance

- A1 (R1) Given a job blocked in a fake provider, When it is cancelled, Then the provider sees a cancelled context and the job is `cancelled`. [T-RW-GO-093]
- A2 (R2) Given a succeeded job, When it is cancelled, Then there is no error and the job is still `succeeded`. [T-RW-GO-094]
- A3 (R3) Given an unknown id, When it is cancelled, Then `ErrJobNotFound` is returned. [T-RW-GO-095]
- A4 (R4) Given two running jobs, When shutdown starts, Then both contexts are cancelled and `Wait` returns. [T-RW-GO-096]
