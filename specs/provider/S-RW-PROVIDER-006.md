---
code: S-RW-PROVIDER-006
title: "GitHub failures become domain errors"
type: PROVIDER
status: implemented
summary: "Not found, unauthorised, rate limited and unavailable GitHub answers map to four domain errors the API turns into status codes."
refs:
  - backend/internal/adapter/github/translate_error.go
  - backend/internal/adapter/github/sender.go
related:
  - S-RW-PROVIDER-003
  - S-RW-PROVIDER-009
tests:
  - T-RW-GO-049
  - T-RW-GO-050
  - T-RW-GO-051
  - T-RW-GO-052
  - T-RW-GO-053
---

## Intent

Nothing above the adapter knows GitHub. HTTP and GraphQL failures are translated once, here, into the domain errors the API maps to status codes.

## Rules

- R1 If GitHub answers that the repository cannot be resolved (GraphQL `NOT_FOUND`), the adapter shall return `ErrRepoNotFound`.
- R2 If GitHub answers 401, the adapter shall return `ErrUnauthorized`.
- R3 If GitHub answers 403 or 429 with an exhausted rate limit (or a retry-after header), or a GraphQL `RATE_LIMITED` error, the adapter shall return `ErrRateLimited` carrying the reset time.
- R4 If GitHub answers 5xx or the connection fails, the adapter shall return `ErrProviderUnavailable`.

## Invariants

- I1 An error returned by the adapter never contains the token.

## Acceptance

- A1 (R1) Given a GraphQL error of type NOT_FOUND, When any read runs, Then `errors.Is(err, ErrRepoNotFound)` is true. [T-RW-GO-049]
- A2 (R2) Given a 401 answer, When any read runs, Then `errors.Is(err, ErrUnauthorized)` is true. [T-RW-GO-050]
- A3 (R3) Given a 403 with `X-RateLimit-Remaining: 0` and a reset header, and a 403 with only a retry-after header, and a 200 GraphQL answer of type `RATE_LIMITED`, When any read runs, Then each gives `ErrRateLimited` (the reset time when GitHub sent one). [T-RW-GO-051]
- A4 (R4) Given a 502 answer and a closed connection, When any read runs, Then both give `ErrProviderUnavailable`. [T-RW-GO-052]
- A5 (I1) Given a failing call made with a token, When the error text is read, Then it does not contain the token. [T-RW-GO-053]

## Decisions

- D1 A GraphQL answer carries errors in a 200 body: NOT_FOUND and RATE_LIMITED are read from `errors[].type`; REST rate limiting is a 403 or 429 with `X-RateLimit-Remaining: 0` and `X-RateLimit-Reset`. The RATE_LIMITED GraphQL shape is taken from the GitHub documentation, it could not be provoked on a real account. Why: step 4 fact check.
- D2 A 403 that is not a rate limit is read as refused credentials. Why: it is what GitHub answers for blocked tokens and SSO-protected repositories.
- D3 Context cancellation and deadline of the caller pass through unchanged; a timeout of the HTTP client is unavailability. Why: the caller must tell its own cancellation from a provider failure.
