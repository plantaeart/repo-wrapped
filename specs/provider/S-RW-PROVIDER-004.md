---
code: S-RW-PROVIDER-004
title: "The GitHub adapter reads the commit history, newest first, up to a cap"
type: PROVIDER
status: implemented
summary: "Commits() pages through the default branch history, maps author, date and size, stops at the cap and says when it truncated."
refs:
  - backend/internal/adapter/github/commits.go
  - backend/internal/adapter/github/paginate.go
related:
  - S-RW-PROVIDER-003
  - S-RW-PROVIDER-008
tests:
  - T-RW-GO-040
  - T-RW-GO-041
  - T-RW-GO-042
  - T-RW-GO-043
  - T-RW-GO-044
---

## Intent

The Wrapped is built from commits. The adapter pages the GraphQL history, reports progress after each page, and stops at the commit cap with `Truncated` set so the analysis can say the data is partial. How a period and the parallel windows work is S-RW-PROVIDER-008.

## Rules

- R1 When `Commits` runs, the adapter shall follow the pagination cursor until the history is exhausted and return every commit, newest first.
- R2 When a commit is mapped, the adapter shall keep its sha, headline, commit date in UTC, additions, deletions and the author (login when GitHub links one, else the commit name and email).
- R3 If the history is longer than the limit, the adapter shall stop at the limit and set `Truncated`.
- R4 When a page has been read, the adapter shall call the progress callback with the number of commits fetched so far.
- R5 When the context is cancelled, the adapter shall stop before the next page and return the context error.

## Acceptance

- A1 (R1) Given a history of 250 commits in three pages, When `Commits` is called, Then 250 commits are returned in answer order and 3 pages were requested. [T-RW-GO-040]
- A2 (R2) Given a commit with a linked user and one without, When mapped, Then the first has the login as author id and the second the email. [T-RW-GO-041]
- A3 (R3) Given a history of 250 commits and a limit of 120, When called, Then 120 commits are returned and `Truncated` is true; with a limit of 250, it is false. [T-RW-GO-042]
- A4 (R4) Given three pages, When called with a callback, Then it receives 100, 200 and 250. [T-RW-GO-043]
- A5 (R5) Given a context cancelled after the first page, When called, Then no second request is sent and the error is `context.Canceled`. [T-RW-GO-044]

## Decisions

- D1 Commit additions and deletions are available in the history connection, so no per-commit call is needed. Why: checked against the real API.
- D2 The author id is the lower-case login when GitHub links a user, else the lower-case email. Why: one person keeps one id across the history.
- D3 A limit of zero or less means no cap. Why: the cap is a caller decision (the analysis uses the window constants).

## Out of scope

- Commits of branches other than the default one.
