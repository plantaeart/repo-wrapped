---
code: S-RW-ANALYSIS-003
title: "Time highlights: busiest day, longest streak, activity clock"
type: ANALYSIS
status: implemented
summary: "Busiest day, longest daily streak and the hour histogram with a chronotype, all in UTC, global or for one user."
refs:
  - AGENTS.md
  - backend/internal/analysis
related:
  - S-RW-ANALYSIS-001
tests:
  - T-RW-GO-071
  - T-RW-GO-072
  - T-RW-GO-073
  - T-RW-GO-074
  - T-RW-GO-075
  - T-RW-GO-076
---

## Intent

Everything about when. All days and hours are UTC (a single constant), so the same history always gives the same answer wherever the server runs.

## Rules

- R1 When BusiestDay runs, it shall return the UTC date with the most commits and its count; a tie goes to the earliest date.
- R2 When LongestStreak runs, it shall return the longest run of consecutive UTC days with at least one commit, with its length, first and last day; a tie goes to the earliest run.
- R3 When ActivityClock runs, it shall return 24 hourly counts (UTC) and the peak hour.
- R4 When ActivityClock runs, it shall classify the chronotype from the peak hour: early bird 05-11, day walker 12-21, night owl otherwise.
- R5 If there are no commits to analyse, each of these strategies shall report not enough data.
- R6 When a user is selected, these strategies shall use only that user's commits.

## Acceptance

- A1 (R1) Given two days with 9 commits, When it runs, Then the earlier is returned with 9. [T-RW-GO-071]
- A2 (R2) Given runs of 3 and 3 days, When it runs, Then the earlier run is returned with length 3. [T-RW-GO-072]
- A3 (R3) Given commits at 02:10, 02:50 and 14:00, When it runs, Then hour 2 has 2, hour 14 has 1 and the peak is 2. [T-RW-GO-073]
- A4 (R4) Given peaks at 7, 15 and 23, When it runs, Then the chronotypes are early bird, day walker and night owl. [T-RW-GO-074]
- A5 (R5) Given no commits, When each runs, Then each returns `ErrNotEnoughData`. [T-RW-GO-075]
- A6 (R6) Given commits of two users, When BusiestDay runs for one, Then the other's commits do not count. [T-RW-GO-076]

## Out of scope

- Local time zones.
