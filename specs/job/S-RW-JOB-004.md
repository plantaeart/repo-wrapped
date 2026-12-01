---
code: S-RW-JOB-004
title: "Results are cached per repository and user, never for token requests"
type: JOB
status: implemented
summary: "An identical anonymous request within the cache time returns the cached Wrapped at once; requests carrying a token bypass the cache."
refs:
  - AGENTS.md
related:
  - S-RW-JOB-001
tests:
  - T-RW-GO-097
  - T-RW-GO-098
  - T-RW-GO-099
  - T-RW-GO-100
  - T-RW-GO-210
  - T-RW-GO-101
---

## Intent

A short in-memory cache of finished Wrappeds spares repeated analysis (the commits themselves are kept by the history store, S-RW-JOB-006). A result built with a caller's token may contain private data and must never be served to someone else.

## Rules

- R1 When a request uses the server default token and the same repository and user were analysed within the cache time, the system shall return a job already `succeeded` with the cached result and call no provider.
- R2 When the cache time has passed, the system shall analyse again.
- R3 When the filter differs (global versus a user, or two users), the system shall treat the requests as different.
- R4 When a partial result is produced, the system shall cache it for the same time and keep its `Partial` flag.
- R5 When the period differs (none, or another from or to day), the system shall treat the requests as different; the same period repeated within the cache time hits the cache.

## Invariants

- I1 A request carrying its own token is never read from or written to the cache.

## Acceptance

- A1 (R1) Given a cached result, When the same request is started, Then the job is `succeeded` at once and the provider saw no call. [T-RW-GO-097]
- A2 (R2) Given a clock moved past the cache time, When the request is started, Then the provider is called. [T-RW-GO-098]
- A3 (R3) Given a cached global result, When a user request is started, Then the provider is called. [T-RW-GO-099]
- A4 (R4) Given a partial result, When served from the cache, Then `Partial` is true. [T-RW-GO-100]
- A5 (I1) Given two identical requests with a token, When both run, Then the provider is called twice and the cache stays empty. [T-RW-GO-101]
- A6 (R5) Given a global job and a job for a period, When the same period is analysed again and then with another end, Then the repeat hits the cache and the other period calls the provider. [T-RW-GO-210]
