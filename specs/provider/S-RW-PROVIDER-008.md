---
code: S-RW-PROVIDER-008
title: The GitHub adapter reads commits in parallel windows over a period
type: PROVIDER
status: implemented
summary: Commits are counted, cut into windows and fetched by a worker queue within [Since, Until), total first, inside the GraphQL points budget.
refs:
  - backend/internal/adapter/github/commits.go
  - backend/internal/adapter/github/commit_planner.go
  - backend/internal/adapter/github/commit_window.go
  - backend/internal/adapter/github/commit_progress.go
  - backend/internal/adapter/github/fan_out.go
  - backend/internal/adapter/github/commit_plan.go
  - backend/internal/adapter/github/rate_budget.go
  - backend/internal/adapter/github/rate_limit_response.go
  - backend/internal/adapter/github/pull_requests.go
related:
  - S-RW-PROVIDER-004
  - S-RW-PROVIDER-005
  - S-RW-PROVIDER-009
  - S-RW-JOB-005
tests:
  - T-RW-GO-214
  - T-RW-GO-215
  - T-RW-GO-216
  - T-RW-GO-217
  - T-RW-GO-218
  - T-RW-GO-219
  - T-RW-GO-220
  - T-RW-GO-221
  - T-RW-GO-222
  - T-RW-GO-340
  - T-RW-GO-343
  - T-RW-GO-344
  - T-RW-GO-345
  - T-RW-GO-346
  - T-RW-GO-348
---

## Intent

A long history read page after page is slow. The adapter counts the commits of the wanted period with cheap queries, cuts the period into windows of a few pages, reads them with a queue of workers (how many run at once adapts, see S-RW-PROVIDER-009) and returns the commits as if read in one pass. It also announces the total so the page can show a percentage.

## Rules

- R1 When `Commits` is given a period, the adapter shall return only the commits in `[Since, Until)`, newest first; a zero bound leaves that side open.
- R2 When the period holds more commits than a few pages, the adapter shall cut it into windows that together span the period with no gap and no overlap.
- R3 When windows finish in any order, the adapter shall still return the commits newest first and shall stop at the limit with `Truncated` set.
- R4 If one window fails, the adapter shall return its error, stop the other workers and return only once none is left running.
- R5 When the count is known, the adapter shall call `OnTotal` once, before any commit page, with the number of commits to expect (capped by the limit), and every `OnPage` count shall stay at or under it.
- R6 If counting fails, the adapter shall read the period as one sequential window and report no total.
- R7 When a limit is set, the adapter shall stop counting windows older than the commits that already fill it.
- R8 If the repository has no commit, the adapter shall return an empty history and report no total.
- R10 When there are more windows than workers, an idle worker shall take the next window, newest first, so one slow window never holds the others back.
- R11 When GitHub reports the points left, the adapter shall read at most the commits those points buy after a reserve is kept (never less than one page); if that is fewer than the period holds, it shall return the newest ones marked `Truncated`, not an error, and announce that smaller total.
- R12 If the points left fall below the reserve during a read, the adapter shall start no further window and return what the newest windows gave, with no gap and `Truncated`.
- R13 When the period holds tens of thousands of commits, the adapter shall plan its windows with a count of queries in proportion to the number of windows, never more than the pool's maximum at once.
- R14 When a limit is set, the adapter shall read each window only as far as the limit still needs after the newer windows, so the window that reaches it is never read past it.
- R9 When `PullRequests` reads its first page, the adapter shall report its total from the answer (capped by the limit).

## Acceptance

- A1 (R2) Given 1000 hourly commits, When read for their whole span, Then all are returned, there are several windows, the first starts at `Since`, the last ends one second before `Until`, and each starts one second after the previous one ends. [T-RW-GO-214]
- A2 (R3) Given windows answered in reverse order and a limit of 333, When read, Then exactly 333 commits come back in history order with `Truncated` true. [T-RW-GO-215]
- A3 (R4) Given the newest window answering 401 while the others wait, When read, Then the error is `ErrUnauthorized` and no more requests than the starting pool size were sent; Given tasks that fail or block in a pool, When the first fails, Then its error is returned, the others are cancelled, none runs after the return and no more start. [T-RW-GO-216, T-RW-GO-345]
- A4 (R5) Given 1000 commits with and without a limit of 300, When read, Then `OnTotal` is called once with 1000 and 300, before any page request, and no count passes it. [T-RW-GO-217]
- A5 (R1) Given 100 commits and a period starting at the 51st and ending at the 11th, When read, Then the 40 commits from the 11th (excluded) back to the 51st (included) are returned. [T-RW-GO-218]
- A6 (R6) Given a count query that fails, When read, Then all 250 commits come back from one sequential window and no total is reported. [T-RW-GO-219]
- A7 (R7) Given 5000 commits, When read with a limit of 100 and without, Then the limited read sends fewer count queries and returns the 100 newest. [T-RW-GO-220]
- A8 (R8) Given a repository without a default branch, When read, Then no commit and no total come back and no commit page is requested. [T-RW-GO-221]
- A9 (R9) Given 150 pull requests with and without a limit of 100, When read, Then the total is 150 and 100, reported after the first page request. [T-RW-GO-222]

- A10 (R10) Given 40 windows and the newest one that never answers until all the others have started, When read, Then it finishes: no window waits behind the blocked one. [T-RW-GO-340]
- A11 (R11) Given 1000 commits and points left that buy 200, When read, Then 200 come back newest first, `Truncated` is true, no error, the total announced is 200 and no count passes it; with a plenty of points the 1000 come back complete. [T-RW-GO-343]
- A12 (R12) Given 40 windows and an answer that reports the points below the reserve, When read, Then no error, the commits are the newest ones with no gap, `Truncated` is true and not every window was requested. [T-RW-GO-344]
- A13 (R13) Given 50000 hourly commits and no period start, When the windows are planned, Then they cover all of them, each fits the window size, the count queries stay within three times the windows, and no more than the pool's maximum ran at once. [T-RW-GO-346]
- A14 (R14) Given 3000 commits in several windows and a limit of 1000, When read, Then the 1000 newest come back with `Truncated` true and the page requests are only those the limit needs. [T-RW-GO-348]

## Decisions

- D1 When `Since` is open the planner splits the history from a fixed early year, not from the repository's creation date; commits dated before that stay in the oldest window and are read sequentially. Why: imported history is older than the repository and, left in one window, would be read page by page after everything else; empty halves cost one count query and are dropped.
- D3 The commit cap is 50000 and the pull request cap 10000. Why: a commit costs one point in fifty and a pull request one in a hundred, so the hour's budget buys either many times over; the cap bounds the memory of a job (a few hundred bytes a commit) and the history file.
- D4 The points reserve and the page cost are constants, not read from GitHub. Why: the reserve is for the other stages and jobs; the page cost of a commit page is one point.
- D2 Pull requests are never windowed: the period is applied by the analysis. Why: their count is small next to commits.
