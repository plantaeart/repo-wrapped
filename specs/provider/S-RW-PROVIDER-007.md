---
code: S-RW-PROVIDER-007
title: "A token authenticates GitHub calls, from the request or the server"
type: PROVIDER
status: implemented
summary: "The request token wins over the server default; GitHub GraphQL needs one, so without any the adapter returns ErrUnauthorized before calling."
refs:
  - backend/internal/adapter/github/auth.go
related:
  - S-RW-PROVIDER-006
tests:
  - T-RW-GO-054
  - T-RW-GO-055
  - T-RW-GO-056
  - T-RW-GO-057
---

## Intent

The GitHub GraphQL API only answers authenticated calls, so a token is required. The server may hold a default one (`GITHUB_TOKEN`); a caller may bring their own, for private repositories or their own rate limit.

## Rules

- R1 When the credentials carry a token, the adapter shall send it as a bearer `Authorization` header.
- R2 When the credentials carry no token and the server has a default, the adapter shall use the default.
- R3 If there is no token at all, the adapter shall return `ErrUnauthorized` without sending a request.

## Invariants

- I1 The adapter never stores a request token: it is not kept between two calls.

## Acceptance

- A1 (R1) Given credentials with a token, When a read runs, Then the server receives `Authorization: Bearer <token>`. [T-RW-GO-054]
- A2 (R2) Given empty credentials and a configured default, When a read runs, Then the default token is sent. [T-RW-GO-055]
- A3 (R3) Given empty credentials and no default, When a read runs, Then `ErrUnauthorized` is returned and the test server saw no request. [T-RW-GO-056]
- A4 (I1) Given a call with token A then a call without a token and no default, When both run, Then the second returns `ErrUnauthorized`. [T-RW-GO-057]

## Decisions

- D1 An anonymous GraphQL call is refused by GitHub (403, rate limit of zero for the graphql resource), so a token is mandatory. Why: checked against the real API in step 4.

## Out of scope

- OAuth login flow: a user pastes a token.
