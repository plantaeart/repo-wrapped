---
code: S-RW-WEB-002
title: "The API client sends typed requests and turns problems into errors"
type: WEB
status: implemented
summary: "apiClient calls the backend with generated types, and a problem+json answer becomes a ProblemError carrying its stable code."
refs:
  - backend/api/openapi.yaml
  - frontend/src/shared/api/apiClient.ts
  - frontend/src/shared/api/problemError.ts
related:
  - S-RW-API-004
  - S-RW-WEB-001
tests:
  - T-RW-WEB-005
  - T-RW-WEB-006
  - T-RW-WEB-007
  - T-RW-WEB-008
  - T-RW-DEV-008
---

## Intent

One place talks HTTP. Types come from the OpenAPI contract, answers are validated, and every failure reaches the UI as a `ProblemError` with a code the UI maps to a message.

## Rules

- R1 When a request succeeds, the client shall return the parsed body validated by its schema.
- R2 If the answer is problem+json, the client shall throw a `ProblemError` carrying the status, the code and the `Retry-After` value when present.
- R3 If the answer is not JSON or does not fit its envelope schema, the client shall throw a `ProblemError` with the `client.invalidResponse` code; highlight payloads are typed by the generated contract types, not re-validated.
- R4 When a provider token is set, the client shall send it in the provider token header on the calls that start work, and not otherwise.

## Invariants

- I1 The generated `schema.d.ts` equals what the generator produces from `openapi.yaml`.

## Acceptance

- A1 (R1) Given a 200 answer, When `getContributors` runs, Then it returns the validated body. [T-RW-WEB-005]
- A2 (R2) Given a 429 problem with `Retry-After: 30`, When a call runs, Then a `ProblemError` with code `provider.rateLimited` and retry 30 is thrown. [T-RW-WEB-006]
- A3 (R3) Given a 200 that is not JSON and a 200 missing an envelope field, When a call runs, Then both give `client.invalidResponse`. [T-RW-WEB-007]
- A4 (R4) Given a token, When contributors are read and a job is started, Then the header is on both; with no token it is on neither. [T-RW-WEB-008]
- A5 (I1) Given the contract, When the generator runs, Then the committed file is identical. [T-RW-DEV-008]
