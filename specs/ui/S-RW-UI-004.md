---
code: S-RW-UI-004
title: "Biggest commit, pull request and language slides render their highlight"
type: UI
status: implemented
summary: "Slides for BiggestCommit, PullRequests and Languages show headline and size, the median merge time and counts, and the language shares."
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

- R1 When the BiggestCommit slide renders, it shall show the headline, the author as a contributor badge and the short sha, and state the added and deleted lines (the scene draws them, the page keeps them for assistive technology).
- R2 When the PullRequests slide renders, it shall show the median time to merge in a human unit as its hero figure, with the opened and merged counts as chips; if none was merged, the hero shall be the opened count and no median shall show.
- R3 When the Languages slide renders, it shall show the language shares as ranked rows with a meter and the percentage, and the `other` share last (S-RW-UI-020).

## Acceptance

- A1 (R1) Given a payload, When rendered, Then each value shows. [T-RW-WEB-050]
- A2 (R2) Given a median of 4 hours and one of 3 days, When rendered, Then `4 hours` and `3 days` show; and with no merged request, no median shows. [T-RW-WEB-051]
- A3 (R3) Given a payload, When rendered, Then the hero and one row per language show in order with their percentages. [T-RW-WEB-052]
