---
code: S-RW-API-006
title: "GET and DELETE /api/v1/wrapped/{id} read and cancel a job"
type: API
status: implemented
summary: "GET returns the job state, stage and counter, and the result or failure once ended; DELETE cancels it; unknown ids give job.notFound."
refs:
  - backend/internal/adapter/httpapi/get_job_handler.go
  - backend/internal/adapter/httpapi/cancel_job_handler.go
  - backend/internal/adapter/httpapi/job_dto.go
related:
  - S-RW-JOB-001
  - S-RW-JOB-003
  - S-RW-API-001
tests:
  - T-RW-GO-126
  - T-RW-GO-127
  - T-RW-GO-128
  - T-RW-GO-129
  - T-RW-GO-253
---

## Intent

The two job routes next to POST: polling a job without SSE, and stopping one. Both read the job store directly; the cancellation rules themselves are in S-RW-JOB-003.

## Rules

- R1 When `GET /api/v1/wrapped/{id}` is called for a known job, the system shall answer 200 with its status, stage and counter, and the result or the failure once it has ended.
- R2 If the job id does not exist, GET shall answer 404 problem+json with code `job.notFound`.
- R3 When `DELETE /api/v1/wrapped/{id}` is called for a known job, the system shall answer 204, whether the job was running or already finished.
- R4 If the job id does not exist, DELETE shall answer 404 problem+json with code `job.notFound`.
- R5 When the job has reported a total, `GET /api/v1/wrapped/{id}` shall carry it next to the counter (zero while unknown).

## Acceptance

- A1 (R1) Given a succeeded job and a failed job, When each is read, Then the first answer holds the result and the second the failure code. [T-RW-GO-126]
- A2 (R2) Given an unknown id, When it is read, Then the status is 404 and the code is `job.notFound`. [T-RW-GO-127]
- A3 (R3) Given a running job and a succeeded job, When each is deleted, Then both answers are 204. [T-RW-GO-128]
- A4 (R4) Given an unknown id, When DELETE is called, Then the status is 404 and the code is `job.notFound`. [T-RW-GO-129]
- A5 (R5) Given a job with a progress event of count 2 and total 8, When it is read, Then its answer carries count 2 and total 8. [T-RW-GO-253]
