---
code: S-RW-ANALYSIS-002
title: "The overview and top-contributors highlights, global and per user"
type: ANALYSIS
status: implemented
summary: "Overview gives totals, first commit and age; TopContributors ranks by commits globally and gives rank and share for one user."
refs:
  - AGENTS.md
  - backend/internal/analysis
related:
  - S-RW-ANALYSIS-001
tests:
  - T-RW-GO-065
  - T-RW-GO-066
  - T-RW-GO-067
  - T-RW-GO-068
  - T-RW-GO-069
  - T-RW-GO-070
  - T-RW-GO-139
  - T-RW-GO-205
---

## Intent

The two opening slides. Global mode describes the repository and its leaders; user mode describes the chosen contributor and where they stand.

## Rules

- R1 When no user is selected, Overview shall report commits, additions, deletions, contributors, first commit date and repository age in days.
- R2 When a user is selected, Overview shall report that user's commits, additions and deletions, their first commit date, and their share of the repository commits as a percentage.
- R3 If there are no commits to analyse (an empty repository, or a user with pull requests only), Overview shall report not enough data.
- R4 When no user is selected, TopContributors shall list at most 5 contributors by commit count descending, each with commits and share; ties break by earliest first commit.
- R5 When a user is selected, TopContributors shall report that user's rank among all contributors and the number of contributors.
- R6 When commits of one person appear under several author ids sharing the same login, the system shall count them once.
- R7 When a contributor is ranked, the entry shall carry the author's login when the provider linked one, so a client can show the profile picture.
- R8 When the filter has a period, Overview shall total only the commits inside it (commits, contributors, share, first commit date), whatever the user selection.

## Acceptance

- A1 (R1) Given a fixed history, When Overview runs globally, Then every total matches the history. [T-RW-GO-065]
- A2 (R2) Given a history where the user wrote 25 of 100 commits, When Overview runs for them, Then commits is 25 and the share is 25. [T-RW-GO-066]
- A3 (R3) Given no commits, When Overview runs globally and for a user, Then it returns `ErrNotEnoughData` both times. [T-RW-GO-067]
- A4 (R4) Given 7 contributors with a tie, When it runs, Then 5 are listed in the expected order. [T-RW-GO-068]
- A5 (R5) Given the user is third of seven, When it runs, Then rank is 3 and the total is 7. [T-RW-GO-069]
- A6 (R6) Given commits authored as `Octo` and `octo`, When counted, Then they are one contributor. [T-RW-GO-070]
- A7 (R7) Given linked authors and one author without a login, When the ranking is built, Then each linked entry carries its login and the unlinked one has none. [T-RW-GO-139]
- A8 (R8) Given a history of four commits and a period holding two of them by two authors, When Overview runs for the period, Then commits is 2, contributors 2, the share 100 and the first commit date is the first one inside the period. [T-RW-GO-205]
