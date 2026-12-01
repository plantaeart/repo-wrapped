---
code: S-RW-ANALYSIS-004
title: "Commit and pull-request highlights: biggest commit and pull requests"
type: ANALYSIS
status: implemented
summary: "BiggestCommit finds the largest change by lines; PullRequests counts opened and merged and gives the median time to merge."
refs:
  - AGENTS.md
  - backend/internal/analysis
related:
  - S-RW-ANALYSIS-001
tests:
  - T-RW-GO-077
  - T-RW-GO-078
  - T-RW-GO-079
  - T-RW-GO-080
  - T-RW-GO-081
  - T-RW-GO-140
---

## Intent

Two highlights about the work itself: the single largest commit and the pull request flow.

## Rules

- R1 When BiggestCommit runs, it shall return the commit with the most added plus deleted lines, with sha, headline, author and totals; a tie goes to the earliest commit.
- R2 When the headline is longer than 120 characters, BiggestCommit shall cut it to 120 and end it with an ellipsis.
- R3 When PullRequests runs, it shall return the number opened, the number merged and the median time from creation to merge, over merged requests only.
- R4 When a user is selected, PullRequests shall count only requests that user opened.
- R5 If there are no commits (BiggestCommit) or no pull requests (PullRequests), the strategy shall report not enough data.
- R6 When BiggestCommit runs, it shall carry the author's login when the provider linked one.

## Acceptance

- A1 (R1) Given three commits of 10, 40 and 40 lines, When it runs, Then the earlier 40-line commit is returned. [T-RW-GO-077]
- A2 (R2) Given a 200 character headline, When it runs, Then the result is 120 characters ending with an ellipsis. [T-RW-GO-078]
- A3 (R3) Given merges after 2, 4 and 10 hours, When it runs, Then the median is 4 hours. [T-RW-GO-079]
- A4 (R4) Given requests by two users, When it runs for one, Then only theirs are counted. [T-RW-GO-080]
- A5 (R5) Given empty input, When each runs, Then each returns `ErrNotEnoughData`. [T-RW-GO-081]
- A6 (R6) Given a commit authored by a linked user, When BiggestCommit runs, Then the result carries that login. [T-RW-GO-140]
