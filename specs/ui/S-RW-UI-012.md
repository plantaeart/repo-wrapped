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
  - frontend/src/features/wrapped/components/CountBlock.tsx
  - frontend/src/shared/ui/useSmoothNumber.ts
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
  - T-RW-WEB-206
  - T-RW-WEB-207
  - T-RW-WEB-208
  - T-RW-WEB-222
  - T-RW-WEB-223
  - T-RW-WEB-224
  - T-RW-WEB-227
  - T-RW-WEB-228
  - T-RW-WEB-229
  - T-RW-WEB-230
  - T-RW-WEB-231
  - T-RW-WEB-233
---

## Intent

A restyle and an a11y pass of the states of S-RW-WEB-007; its behaviour rules stay.

## Rules

- R1 While a job runs, the page shall show the stage and its counter in a panel with `role="status"`.
- R2 If the job fails, the page shall show the mapped message and the link home in a panel with `role="alert"`.
- R3 While a job runs, the page shall not show the raw job id as its title.
- R4 While the job runs or after it failed, the animated background shall be shown; while the story plays it shall not.
- R5 While a job runs, the page shall show a progress bar that fills with the stage, one step per stage, and is complete at the last stage.
- R6 When the total of the stage is known, the progress panel shall add a second bar and show one block of the stage, the bar, the count `current / total` and its percentage; the count shall never exceed the total.
- R9 The bar, the count and the percentage shall ease toward the latest reported count frame by frame, never past it, never back and ending exactly on it, showing 100% only when the count reaches the total; with reduced motion or a hidden tab they shall show the reported count at once; a count mounted already high (a page reload mid-job) shall show at once and ease only from there; a new stage shall start again at its first reported count (0).
- R7 While the total is unknown on a counted stage (commits, pull requests), the progress panel shall add the second bar in its indeterminate state (a `progressbar` without a current value) with the counting message, or the plain counter once something was counted, and no percentage; when the total arrives the determinate bar shall replace it.
- R8 While the total is unknown on any other stage, the progress panel shall show the plain counter and a single bar.

## Acceptance

- A1 (R1) Given a running state, When rendered, Then a status element holds the stage label and the counter. [T-RW-WEB-090]
- A2 (R2) Given a failed state, When rendered, Then an alert holds the message and the home link. [T-RW-WEB-091]
- A3 (R3) Given a job id, When progress renders, Then the heading does not contain the id. [T-RW-WEB-092]
- A4 (R4) Given running, failed and done states, When rendered, Then the background is present for the first two and absent for the last. [T-RW-WEB-093]
- A5 (R5) Given a running state at a stage, When rendered, Then a progressbar shows the stage position out of the stage count. [T-RW-WEB-108]
- A6 (R5) Given each job stage in order, When its fraction is computed, Then it never decreases and the last stage is the complete bar. [T-RW-WEB-109]
- A7 (R6) Given 1200 of a total of 5000 commits, When progress renders, Then a second bar named for the count shows 1200 of 5000, once settled the text reads `1,200 / 5,000` with `24%`, and there are two progress bars. [T-RW-WEB-206]
- A8 (R6) Given 6000 of a total of 5000, When progress renders, Then, once settled, the count shows 5,000 / 5,000 and 100%. [T-RW-WEB-207]
- A9 (R7) Given 200 commits and a total of 0, When progress renders, Then the second bar has no current value, the plain counter shows and there is no percentage. [T-RW-WEB-208]
- A10 (R7) Given 0 commits and a total of 0, When progress renders, Then the counting message and an indeterminate second bar show; When the total of 5000 arrives, Then the bar reports its value. [T-RW-WEB-222]
- A11 (R8) Given a stage that is not counted and a total of 0, When progress renders, Then there is one bar. [T-RW-WEB-223]
- A12 (R7) Given the indeterminate bar, When motion is reduced, Then it is still; When the tab is hidden, Then it is paused. [T-RW-WEB-224]
- A13 (R9) Given a count, When frames pass, Then the shown count never decreases or exceeds the count, is between 0 and it midway and equals it at the end. [T-RW-WEB-227]
- A14 (R9) Given reduced motion, When rendered, Then the reported count and its percentage show at once. [T-RW-WEB-228]
- A15 (R9) Given a count just below the total, When frames pass, Then 100% never shows until the count equals the total. [T-RW-WEB-229]
- A16 (R9) Given a hidden tab, When it hides mid-ease, Then the reported count shows at once. [T-RW-WEB-230]
- A17 (R9) Given a settled stage, When the stage changes, Then the count restarts from the first count of the new stage, 0. [T-RW-WEB-231]
- A18 (R9) Given a count of 3000 of 5000 at mount, When rendered, Then 3,000 shows at once; When the count becomes 3500, Then the shown count eases up from 3000 to 3500 without going back. [T-RW-WEB-233]

## Out of scope

- Showing the repository name while running: the job state does not carry it.
