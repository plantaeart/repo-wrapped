---
code: S-RW-WEB-007
title: "The wrapped page shows loading, failure and the story"
type: WEB
status: implemented
summary: "The page follows the job: stage progress while it runs, a mapped message and a way back on failure, the story player on success."
refs:
  - frontend/src/features/wrapped/components/WrappedPage.tsx
  - frontend/src/features/wrapped/hooks/useCancelOnLeave.ts
related:
  - S-RW-WEB-003
tests:
  - T-RW-WEB-028
  - T-RW-WEB-029
  - T-RW-WEB-030
  - T-RW-WEB-031
  - T-RW-WEB-032
---

## Intent

The page between the form and the story.

## Rules

- R1 While the job runs, the page shall show the current stage and, when the stage has one, its counter.
- R2 If the job fails, the page shall show the message mapped to the code and a link to the home page.
- R3 When the job succeeds, the page shall show the story player with the highlights.
- R4 When the result is partial, the page shall show a notice that only the most recent activity was analysed.
- R5 When the user leaves a running job page, the page shall cancel the job.

## Acceptance

- A1 (R1) Given a progress state for commits with 200, When rendered, Then the stage label and `200` show. [T-RW-WEB-028]
- A2 (R2) Given a failed state `repo.notFound`, When rendered, Then its message and the link show. [T-RW-WEB-029]
- A3 (R3) Given a done state, When rendered, Then the player shows the first slide. [T-RW-WEB-030]
- A4 (R4) Given a partial result, When rendered, Then the partial notice shows; with a complete result it does not. [T-RW-WEB-031]
- A5 (R5) Given a running job, When the component unmounts, Then a DELETE is sent. [T-RW-WEB-032]
