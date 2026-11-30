---
code: S-RW-PROVIDER-003
title: "The GitHub adapter reads a repository and its top contributors"
type: PROVIDER
status: implemented
summary: "Repository() (GraphQL) and TopContributors() (REST) map GitHub answers to domain values, most active contributors first."
refs:
  - backend/internal/adapter/github/repository.go
  - backend/internal/adapter/github/contributors.go
related:
  - S-RW-PROVIDER-002
tests:
  - T-RW-GO-036
  - T-RW-GO-037
  - T-RW-GO-038
  - T-RW-GO-039
---

## Intent

First two reads of the `RepoProvider` port: the repository card (name, description, creation date, stars, default branch; GraphQL) and the contributor list shown in the home picker (REST `contributors` endpoint: GraphQL has no contributor ranking). Tests run against an `httptest` server that returns recorded JSON.

## Rules

- R1 When the repository exists, `Repository` shall return its canonical name, description, creation date, star count, default branch and URL.
- R2 When `TopContributors` is called with a limit, the adapter shall return at most that many contributors, ordered by commit count descending, with login, display name and avatar URL.
- R3 When contributors are mapped, the adapter shall use the login as display name, since the endpoint gives no real name, and keep the avatar URL.
- R4 When the repository has no commits, `TopContributors` shall return an empty list and no error.

## Acceptance

- A1 (R1) Given a recorded repository answer, When `Repository` is called, Then every field is mapped. [T-RW-GO-036]
- A2 (R2) Given a recorded answer with 8 contributors and a limit of 5, When called, Then 5 are returned from the most to the least active. [T-RW-GO-037]
- A3 (R3) Given a recorded contributor, When mapped, Then the display name equals the login and the avatar URL is kept. [T-RW-GO-038]
- A4 (R4) Given an empty repository answer, When called, Then the list is empty and the error is nil. [T-RW-GO-039]

## Decisions

- D1 The contributor ranking comes from the REST contributors endpoint, the only ranked list; an empty repository answers 204 with no body and is read as an empty list. Why: checked against the real API in step 4.
- D2 The page size cap of GitHub is 100 records per connection (asking for 101 is refused with EXCESSIVE_PAGINATION). Why: checked against the real API.
