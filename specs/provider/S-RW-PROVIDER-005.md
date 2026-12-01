---
code: S-RW-PROVIDER-005
title: "The GitHub adapter reads pull requests and languages"
type: PROVIDER
status: implemented
summary: "PullRequests() maps author, dates and state with a cap and a truncated flag; Languages() gives share by size, largest first."
refs:
  - backend/internal/adapter/github/pull_requests.go
  - backend/internal/adapter/github/languages.go
related:
  - S-RW-PROVIDER-004
  - S-RW-PROVIDER-008
tests:
  - T-RW-GO-045
  - T-RW-GO-046
  - T-RW-GO-047
  - T-RW-GO-048
---

## Intent

The two remaining reads the highlights need: pull request activity and the language breakdown of the repository.

## Rules

- R1 When `PullRequests` runs, the adapter shall return each pull request with number, author login, creation date, merge date (absent when not merged) and state (open, merged, closed).
- R2 If there are more pull requests than the limit, the adapter shall stop at the limit and set `Truncated`.
- R3 When `Languages` runs, the adapter shall return each language with its byte size and its percentage of the total, largest first.
- R4 When the repository has no language data, `Languages` shall return an empty list and no error.

## Acceptance

- A1 (R1) Given a recorded answer with one open, one merged and one closed request, When called, Then the three states are mapped and only the merged one has a merge date. [T-RW-GO-045]
- A2 (R2) Given 150 pull requests and a limit of 100, When called, Then 100 are returned and `Truncated` is true. [T-RW-GO-046]
- A3 (R3) Given languages of 600, 300 and 100 bytes, When called, Then the percentages are 60, 30 and 10 in that order. [T-RW-GO-047]
- A4 (R4) Given an answer with no languages, When called, Then the list is empty and the error is nil. [T-RW-GO-048]

## Decisions

- D1 Pull requests are read newest first by creation date, page by page, with the same paging rule as commits.
