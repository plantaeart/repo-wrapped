---
code: S-RW-JOB-005
title: Progress events carry the announced total and are throttled
type: JOB
status: implemented
summary: A progress event holds a count and, once the provider knows it, the expected total; events inside a short interval are dropped.
refs:
  - backend/internal/app/progress_throttle.go
  - backend/internal/app/job_runner.go
  - backend/internal/adapter/memory/job_store.go
  - backend/internal/domain/job_event.go
  - backend/internal/constants/progress.go
related:
  - S-RW-JOB-001
  - S-RW-JOB-002
  - S-RW-PROVIDER-008
tests:
  - T-RW-GO-208
  - T-RW-GO-212
  - T-RW-GO-250
---

## Intent

Reading a long history takes a while, so the page shows a counter and, when the provider can say how many items to expect, a percentage. Providers report progress after every page; the job must not flood its subscribers.

## Rules

- R1 When the provider announces the expected number of items, the job shall carry that total in every following progress event of the stage; without an announcement the total is zero.
- R2 When progress reports arrive in quick succession, the job shall publish the first event, any event that changes the stage or the total, and the event that reaches the total, and drop the others that fall inside the progress interval.
- R3 When a progress event is stored, the store shall keep its stage, count and total in the job and in the events a late client replays.

## Acceptance

- A1 (R1) Given a provider announcing 2 commits, When the job runs, Then the last commits progress event holds count 2 and total 2. [T-RW-GO-212]
- A2 (R2) Given a sequence of reports at known times, When each is offered to the throttle, Then the first report, a total announcement, one after the interval, the one reaching the total and a stage change pass, and the reports inside the interval (a lower count from a slower worker included) are dropped. [T-RW-GO-208]
- A3 (R3) Given a progress event with count 3 and total 9, When it is appended, Then the job reads count 3 and total 9 and a late subscriber replays an event with total 9. [T-RW-GO-250]

## Out of scope

- How the total is obtained (S-RW-PROVIDER-008); how it reaches the client over HTTP (S-RW-API-006, S-RW-JOB-002).
