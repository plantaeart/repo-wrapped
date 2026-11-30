---
code: S-RW-API-003
title: "GET /api/v1/repos/contributors lists the top contributors of a repo"
type: API
status: implemented
summary: "Takes a repo URL, returns the most active contributors, and maps every provider failure to a stable status and code."
refs:
  - backend/internal/adapter/httpapi/contributors_handler.go
  - backend/internal/adapter/httpapi/problem_mapper.go
related:
  - S-RW-API-002
  - S-RW-PROVIDER-003
  - S-RW-PROVIDER-006
tests:
  - T-RW-GO-117
  - T-RW-GO-118
  - T-RW-GO-119
  - T-RW-GO-120
  - T-RW-GO-121
  - T-RW-GO-122
---

## Intent

The home page needs the contributor list before a job starts: it also proves the repository exists and is readable.

## Rules

- R1 When `url` names a readable repository, the system shall answer 200 with the repository summary and up to `limit` (default 20, maximum 100) contributors.
- R2 If `url` is missing, invalid or unsupported, the system shall answer 422 with the codes of S-RW-API-002.
- R3 If the provider reports `ErrRepoNotFound`, the system shall answer 404 with code `repo.notFound`.
- R4 If the provider reports `ErrUnauthorized`, the system shall answer 401 with code `provider.authRequired`.
- R5 If the provider reports `ErrRateLimited`, the system shall answer 429 with code `provider.rateLimited` and a `Retry-After` header computed from the reset time.
- R6 If the provider reports `ErrProviderUnavailable` or any unknown error, the system shall answer 502 with code `provider.unavailable` or 500 with `server.internal`.

## Acceptance

- A1 (R1) Given a fake provider, When called with `limit=3`, Then the answer holds 3 contributors and the repository name. [T-RW-GO-117]
- A2 (R2) Given no url and an unsupported url, When called, Then both answers are 422 with the matching code. [T-RW-GO-118]
- A3 (R3) Given a provider returning `ErrRepoNotFound`, When called, Then the status is 404 and the code is `repo.notFound`. [T-RW-GO-119]
- A4 (R4) Given `ErrUnauthorized`, When mapped, Then the status is 401 and the code is `provider.authRequired`. [T-RW-GO-120]
- A5 (R5) Given `ErrRateLimited` resetting in 90 seconds, When mapped, Then the status is 429 and `Retry-After` is 90. [T-RW-GO-121]
- A6 (R6) Given each of the two errors, When mapped, Then the answers are 502 and 500 with those codes. [T-RW-GO-122]
