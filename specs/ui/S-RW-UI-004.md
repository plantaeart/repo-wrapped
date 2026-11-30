---
code: S-RW-UI-004
title: "Biggest commit, pull request and language slides render their highlight"
type: UI
status: implemented
summary: "Slides for BiggestCommit, PullRequests and Languages show headline and size, opened/merged/median merge time, and a language bar with other."
refs:
  - frontend/src/features/wrapped/slides/BiggestCommitSlide.tsx
  - frontend/src/features/wrapped/slides/PullRequestsSlide.tsx
  - frontend/src/features/wrapped/slides/LanguagesSlide.tsx
  - frontend/src/shared/format/formatDuration.ts
related:
  - S-RW-UI-002
  - S-RW-ANALYSIS-004
  - S-RW-ANALYSIS-005
tests:
  - T-RW-WEB-050
  - T-RW-WEB-051
  - T-RW-WEB-052
---

## Intent

The last three highlight slides.

## Rules

- R1 When the BiggestCommit slide renders, it shall show the headline, the author, the added and deleted lines and the short sha.
- R2 When the PullRequests slide renders, it shall show the opened and merged counts and the median time to merge in a human unit; if none was merged, it shall omit the median.
- R3 When the Languages slide renders, it shall show one segment per language with its percentage, and the `other` share last.

## Acceptance

- A1 (R1) Given a payload, When rendered, Then each value shows. [T-RW-WEB-050]
- A2 (R2) Given a median of 4 hours and one of 3 days, When rendered, Then `4 hours` and `3 days` show; and with no merged request, no median shows. [T-RW-WEB-051]
- A3 (R3) Given a payload, When rendered, Then the segments and percentages show in order. [T-RW-WEB-052]
