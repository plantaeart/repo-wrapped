---
code: S-RW-API-002
title: "POST /api/v1/wrapped validates the request and starts a job"
type: API
status: implemented
summary: "A valid body gives 202 with the job id and a Location; invalid JSON, a bad URL, login or period, or a big body get a stable problem code."
refs:
  - backend/internal/adapter/httpapi/start_wrapped_handler.go
  - backend/internal/adapter/httpapi/decode_json.go
  - backend/internal/adapter/httpapi/problem_mapper.go
  - backend/internal/domain/wrapped_request.go
related:
  - S-RW-JOB-001
  - S-RW-API-001
  - S-RW-DOMAIN-003
tests:
  - T-RW-GO-110
  - T-RW-GO-111
  - T-RW-GO-112
  - T-RW-GO-113
  - T-RW-GO-114
  - T-RW-GO-115
  - T-RW-GO-116
  - T-RW-GO-251
  - T-RW-GO-252
  - T-RW-GO-331
---

## Intent

The write side of the API: strict decoding, domain validation, then the job starts.

## Rules

- R1 When the body is `{"url": ..., "login": ...?}` and valid, the system shall answer 202 with `{"id": ...}` and a `Location` header to `/api/v1/wrapped/{id}`.
- R2 If the body is not JSON, has an unknown field or a wrong type, the system shall answer 400 with code `request.invalidBody`.
- R3 If the body is larger than 4096 bytes, the system shall answer 413 with code `request.tooLarge`.
- R4 If the URL is invalid or no provider claims it, the system shall answer 422 with code `repo.url.invalid` or `repo.url.unsupported`.
- R5 If the login is present and holds anything but letters, digits and dashes, or is longer than 39 characters, the system shall answer 422 with code `request.invalidLogin`.
- R6 If the job capacity is reached, the system shall answer 503 with code `job.capacity` and a `Retry-After` header.
- R7 When the body carries `from` and/or `to` as `YYYY-MM-DD` UTC days, the system shall accept a valid period with 202 (the job then covers `[from, to]`, S-RW-DOMAIN-003); if a value is not such a date, `from` is after `to`, `to` is after today, or a day is before 1970-01-01 (including `0001-01-01`), the system shall answer 422 with code `request.invalidPeriod`.

## Invariants

- I1 The provider token header is read for the call and never appears in a response, a log line or a stored job.

## Acceptance

- A1 (R1) Given a valid body, When POSTed, Then the status is 202, the body has an id and `Location` ends with it. [T-RW-GO-110]
- A2 (R2) Given `nope`, `{"url":1}` and `{"extra":true}`, When POSTed, Then each answer is 400 `request.invalidBody`. [T-RW-GO-111]
- A3 (R3) Given a 10000 byte body, When POSTed, Then the status is 413 and the code is `request.tooLarge`. [T-RW-GO-112]
- A4 (R4) Given `https://example.com/o/r` and `x`, When POSTed, Then the codes are `repo.url.unsupported` and `repo.url.invalid`. [T-RW-GO-113]
- A5 (R5) Given `bad login!`, When POSTed, Then the status is 422 and the code is `request.invalidLogin`. [T-RW-GO-114]
- A6 (R6) Given a full job runner, When POSTed, Then the status is 503 with `Retry-After`. [T-RW-GO-115]
- A7 (I1) Given a request with the token header, When it is answered, Then the token is not in the response, the log output or the job snapshot. [T-RW-GO-116]
- A8 (R7) Given `from` as `05/01/2026`, `to` as `2026-13-40`, a `from` after `to` and a `to` in the future, When POSTed, Then each answer is 422 `request.invalidPeriod`. [T-RW-GO-251]
- A9 (R7) Given a valid period, only a `from`, and only a `to`, When POSTed, Then each answer is 202. [T-RW-GO-252]
- A10 (R7) Given `from` as `0001-01-01` and `to` as `1969-12-31`, When POSTed, Then each answer is 422 `request.invalidPeriod`. [T-RW-GO-331]
