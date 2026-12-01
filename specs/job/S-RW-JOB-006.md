---
code: S-RW-JOB-006
title: Commits come from a local history store kept in sync with the provider
type: JOB
status: implemented
summary: Without a token the store keeps a covered span of the history and fetches only what is newer or older; token requests read the provider.
refs:
  - backend/internal/app/commit_source.go
  - backend/internal/app/keyed_mutex.go
  - backend/internal/app/job_runner.go
  - backend/internal/port/history_store.go
related:
  - S-RW-DOMAIN-004
  - S-RW-JOB-001
  - S-RW-JOB-004
  - S-RW-PROVIDER-008
tests:
  - T-RW-GO-211
  - T-RW-GO-300
  - T-RW-GO-301
  - T-RW-GO-302
  - T-RW-GO-303
  - T-RW-GO-304
  - T-RW-GO-305
  - T-RW-GO-306
  - T-RW-GO-307
  - T-RW-GO-308
  - T-RW-GO-309
  - T-RW-GO-320
  - T-RW-GO-321
  - T-RW-GO-322
  - T-RW-GO-323
  - T-RW-GO-324
  - T-RW-GO-325
---

## Intent

Public repositories are read from GitHub once; later jobs only fetch the commits added since, and the older ones a request needs that the store does not cover yet. The store records its coverage (the oldest instant whose commits are all stored), so a period request never pulls the whole history. A request with its own token may unlock private data, so it never touches the store.

## Rules

- R1 When a request carries no token and the repository is not stored, the job shall fetch the commits (capped) from the period start (the whole history when there is none) up to now, store them with their coverage and use them; it shall never fetch the whole history for a period request.
- R2 When the repository is stored, the job shall fetch only the commits since the newest stored one and append the new ones.
- R3 If the newest stored commit is no longer in the provider's answer (history rewritten), the job shall drop the stored history, fetch it again as in R1 and store that.
- R4 When a request carries a token, the job shall read the provider directly, with the period of the request as bounds on the commits, and never read or write the store.
- R5 If a fetch fails or the job is cancelled, the store shall stay as it was.
- R6 When the request needs commits older than the stored coverage (no period start, or a start before it), the job shall fetch only the range between the request start and the coverage, add it to the store and move the coverage back; the store never holds more than the commit cap.
- R7 If the store already holds the commit cap and the request needs older commits, the job shall answer from the store and mark the result partial.
- R8 The result shall be partial when the request start (or the beginning of the history when there is none) is before the coverage after syncing, or when the pull requests were capped; a period inside the coverage is complete.
- R9 When two jobs run on the same repository, the second shall wait for the first and then catch up, so a range is fetched once.
- R10 If a job is cancelled while waiting for the repository, the job shall end cancelled without hanging.
- R11 When the commit stage reads the provider more than once (catch-up, then older range), the progress count shall never decrease and the total shall only grow.

## Invariants

- I1 A commit fetched with a caller's token is never written to the store and never served from it.

## Acceptance

- A1 (R1) Given an empty store and a request with no period start, When the job runs, Then one unbounded provider call is made with the commit cap and the whole history is stored with no coverage start. [T-RW-GO-300]
- A15 (R1) Given an empty store and a one-day period, When the job runs, Then one provider call is made from the period start with no end and the commit cap, the commits are stored with the period start as coverage, and the result is complete. [T-RW-GO-320]
- A2 (R2) Given a stored history, When a later job runs, Then the provider is asked for commits since the newest stored one and the new commits are stored in front. [T-RW-GO-301]
- A3 (R3) Given a stored history and a provider answer without its newest commit, When a job runs, Then the provider is read again and the store holds the new history only. [T-RW-GO-302]
- A4 (R4, I1) Given a request with a token, When it runs on an empty store and on a filled one, Then the store sees no load and no write and the provider is called each time. [T-RW-GO-303]
- A5 (R4) Given a token request with a period, When the job runs, Then the provider receives the period start and its exclusive end (the day after `To`) as bounds for the commits and no bounds for the pull requests. [T-RW-GO-211]
- A6 (R5) Given a failing provider, When the first job and a later catch-up fail, Then nothing is stored by the first and the stored history is unchanged after the second. [T-RW-GO-304]
- A7 (R5) Given a fetch blocked in progress, When the job is cancelled, Then it ends cancelled and nothing is stored. [T-RW-GO-305]
- A8 (R6) Given a stored history covering from a day and a period starting before it, When the job runs, Then after the catch-up the provider is read only between the period start and the coverage, the commits are added and the coverage moves to the period start. [T-RW-GO-306]
- A16 (R6, R8) Given a store holding only a period and a request with no period start, When the job runs, Then after the catch-up the provider is read from the beginning of the history up to the coverage, and the result is complete with no coverage start. [T-RW-GO-321]
- A9 (R6, R8) Given a stored history cut at the cap, When a job with no period start runs and one with a period inside the coverage runs, Then the first is partial and the second complete, and the second reads the provider only to catch up. [T-RW-GO-307, T-RW-GO-322]
- A10 (R9) Given two jobs started together on one repository, When both end, Then there was one first fetch and one catch-up. [T-RW-GO-308]
- A11 (R10) Given a job waiting for the repository held by another, When it is cancelled, Then it ends cancelled. [T-RW-GO-309]
- A12 (R7, R8) Given a stored history already holding the commit cap, When a job needs older commits, Then only the catch-up reaches the provider and the result is partial. [T-RW-GO-323]
- A13 (R6, R8) Given an older range that the cap cuts, When the job runs, Then the coverage moves back only to the oldest commit read and the result is partial. [T-RW-GO-324]
- A14 (R11) Given a job that catches up and then reads an older range, When its commit progress is read, Then the count never decreases and the total only grows. [T-RW-GO-325]

## Decisions

- D1 The first fetch of a period starts at the period start, not at the beginning of the history. Why: a long history takes minutes to read and a period only needs its own commits; the older ones are fetched later, only when a request asks for them.
- D2 The coverage of a capped read starts just after the oldest commit read, because commits sharing that instant may have been cut.
