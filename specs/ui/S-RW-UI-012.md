---
code: S-RW-UI-012
title: "The wrapped loading and failure screens are labelled panels"
type: UI
status: implemented
summary: "Progress and failure screens are labelled BasePanels over the animated background, with no raw job id as title."
refs:
  - frontend/src/features/wrapped/components/JobProgress.tsx
  - frontend/src/features/wrapped/components/JobFailure.tsx
  - frontend/src/features/wrapped/components/WrappedPage.tsx
related:
  - S-RW-UI-007
  - S-RW-UI-008
  - S-RW-WEB-007
tests:
  - T-RW-WEB-090
  - T-RW-WEB-091
  - T-RW-WEB-092
  - T-RW-WEB-093
  - T-RW-WEB-108
  - T-RW-WEB-109
---

## Intent

A restyle and an a11y pass of the states of S-RW-WEB-007; its behaviour rules stay.

## Rules

- R1 While a job runs, the page shall show the stage and its counter in a panel with `role="status"`.
- R2 If the job fails, the page shall show the mapped message and the link home in a panel with `role="alert"`.
- R3 While a job runs, the page shall not show the raw job id as its title.
- R4 While the job runs or after it failed, the animated background shall be shown; while the story plays it shall not.
- R5 While a job runs, the page shall show a progress bar that fills with the stage, one step per stage, and is complete at the last stage.

## Acceptance

- A1 (R1) Given a running state, When rendered, Then a status element holds the stage label and the counter. [T-RW-WEB-090]
- A2 (R2) Given a failed state, When rendered, Then an alert holds the message and the home link. [T-RW-WEB-091]
- A3 (R3) Given a job id, When progress renders, Then the heading does not contain the id. [T-RW-WEB-092]
- A4 (R4) Given running, failed and done states, When rendered, Then the background is present for the first two and absent for the last. [T-RW-WEB-093]
- A5 (R5) Given a running state at a stage, When rendered, Then a progressbar shows the stage position out of the stage count. [T-RW-WEB-108]
- A6 (R5) Given each job stage in order, When its fraction is computed, Then it never decreases and the last stage is the complete bar. [T-RW-WEB-109]

## Out of scope

- Showing the repository name while running: the job state does not carry it.
