---
code: S-RW-PROVIDER-009
title: GitHub failures are retried, rate limits pause all requests, load adapts
type: PROVIDER
status: implemented
summary: Transient failures are retried up to five times; a Retry-After pauses every request; parallelism adapts; the log never shows the token.
refs:
  - backend/internal/adapter/github/sender.go
  - backend/internal/adapter/github/pacer.go
  - backend/internal/adapter/github/fan_out.go
  - backend/internal/adapter/github/translate_error.go
  - backend/internal/constants/github.go
related:
  - S-RW-PROVIDER-006
  - S-RW-PROVIDER-007
  - S-RW-PROVIDER-008
tests:
  - T-RW-GO-223
  - T-RW-GO-224
  - T-RW-GO-225
  - T-RW-GO-226
  - T-RW-GO-227
  - T-RW-GO-341
  - T-RW-GO-342
  - T-RW-GO-347
  - T-RW-GO-350
  - T-RW-GO-351
---

## Intent

Parallel reads make it likely that one GitHub request now and then fails for a moment, and a fast read can hit GitHub's secondary limits. The adapter retries those failures before it gives up, says in the log why it did, makes every request wait when GitHub asks for a pause, and runs fewer windows at once after a failure and more after a run of successes.

## Rules

- R1 When GitHub answers 502, 503 or 504, or the connection is dropped, the adapter shall wait and send the request again, and return the data of the retry that succeeds.
- R2 If the failure lasts for five attempts, the adapter shall give up and return `ErrProviderUnavailable`, waiting twice as long before each new attempt as before the previous one.
- R3 When the failed answer carries a `Retry-After` header, the adapter shall wait that long instead, at most a fixed cap.
- R4 If GitHub answers 401, 403, 404, 429 or 500 without a `Retry-After`, the adapter shall return the translated error at once and not retry.
- R5 When the context is cancelled while waiting, the adapter shall stop retrying and return the context error.
- R6 When a failure is logged, the log shall say why GitHub was unavailable (the status or the error) and never contain the token.
- R7 When GitHub answers 403 or 429 with a `Retry-After`, or 502/503/504 with one, the adapter shall pause every request of the provider for that long (at most a fixed cap) and retry the failed one afterwards, and no request shall start before the pause ends.
- R8 When windows run in parallel, the number running at once shall start at a fixed value, grow by one after each run of successful requests up to a fixed maximum, and be halved (never below one) after a transient failure or a rate limit, a burst of failures from one incident halving it once.

## Invariants

- I1 No retry ever sends the same request more than five times.
- I2 No more windows than the maximum ever run at once, however many requests succeed.

## Acceptance

- A1 (R1) Given a 502, a 503, a 504 and a dropped connection each followed by a good answer, When a read runs, Then it succeeds after one wait of the base backoff. [T-RW-GO-223]
- A2 (R2, R3, I1) Given a 502 that never stops, When a read runs, Then there are five requests, the waits are the base backoff doubling each time (1x, 2x, 4x, 8x), and the error is `ErrProviderUnavailable`; with `Retry-After: 3` every wait is 3 seconds, and with `Retry-After: 3600` the wait is the cap. [T-RW-GO-224]
- A3 (R4) Given each of 401, 403, 404, 429 and 500 without a `Retry-After`, When a read runs, Then one request is sent, no wait happens and an error is returned. [T-RW-GO-225]
- A4 (R5) Given a context cancelled during the first wait, When a read runs, Then the error is `context.Canceled` and only one request was sent. [T-RW-GO-226]
- A5 (R6) Given a failing 502 and a logger, When a read runs, Then the log contains `502` and not the token. [T-RW-GO-227]
- A6 (R8) Given the pacer, When requests succeed in runs, fail in a burst, then fail again after the cooldown, Then the number of windows rises by one per run up to the maximum, halves once for the burst, halves again after the cooldown and never goes below one. [T-RW-GO-341]
- A7 (R7) Given a pause set after a `Retry-After` of 30 seconds and several workers waiting, When they proceed, Then none does before the pause ended, a longer one is capped and a shorter one never shortens it. [T-RW-GO-342]
- A8 (I2) Given 200 fast tasks, When the pool runs them, Then never more than the maximum ran at once. [T-RW-GO-347]
- A9 (R7) Given a 429 with `Retry-After: 30` followed by a good answer, When a read runs, Then the data comes back after one wait of 30 seconds and the concurrency was halved. [T-RW-GO-350]
- A10 (R8) Given a 502 followed by a good answer, When a read runs, Then the concurrency is halved once. [T-RW-GO-351]
