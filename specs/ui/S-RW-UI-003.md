---
code: S-RW-UI-003
title: "Overview, contributors and time slides render their highlight"
type: UI
status: implemented
summary: "Slides for Overview, TopContributors, BusiestDay, LongestStreak and ActivityClock show the payload figures with count-up and the chronotype."
refs:
  - frontend/src/features/wrapped/slides/OverviewSlide.tsx
  - frontend/src/features/wrapped/slides/TopContributorsSlide.tsx
  - frontend/src/features/wrapped/slides/BusiestDaySlide.tsx
  - frontend/src/features/wrapped/slides/LongestStreakSlide.tsx
  - frontend/src/features/wrapped/slides/ActivityClockSlide.tsx
  - frontend/src/features/wrapped/slides/useCountUp.ts
  - frontend/src/shared/format/formatNumber.ts
  - frontend/src/shared/format/formatDate.ts
  - frontend/src/shared/format/chronotypeLabel.ts
related:
  - S-RW-UI-002
  - S-RW-ANALYSIS-002
  - S-RW-ANALYSIS-003
tests:
  - T-RW-WEB-044
  - T-RW-WEB-045
  - T-RW-WEB-046
  - T-RW-WEB-047
  - T-RW-WEB-048
  - T-RW-WEB-049
---

## Intent

The first five highlight slides. Figures come from the payload; the text from the messages; the numbers count up unless motion is reduced.

## Rules

- R1 When the Overview slide renders, it shall show commits, additions, deletions and contributors (global) or commits, additions, deletions and share (user).
- R2 When the TopContributors slide renders globally, it shall list the contributors with their commits (the scene draws them on the podium, the page keeps the list for assistive technology); for a user it shall show their rank out of the total.
- R3 When the BusiestDay slide renders, it shall show the date as a date badge and its commit count.
- R4 When the LongestStreak slide renders, it shall show the length in days and the first and last day as a range.
- R5 When the ActivityClock slide renders, it shall list the 24 hours with their counts for assistive technology, mark the peak hour and name the chronotype.
- R6 When the user prefers reduced motion, the count-up shall show the final number at once.

## Acceptance

- A1 (R1) Given each payload, When rendered, Then its figures show. [T-RW-WEB-044]
- A2 (R2) Given each payload, When rendered, Then the list or the rank shows. [T-RW-WEB-045]
- A3 (R3) Given a payload, When rendered, Then the date badge and the count show. [T-RW-WEB-046]
- A4 (R4) Given a payload, When rendered, Then the length and the dates show. [T-RW-WEB-047]
- A5 (R5) Given a payload, When rendered, Then 24 hours are listed, the peak is marked and the chronotype label shows. [T-RW-WEB-048]
- A6 (R6) Given reduced motion, When a slide renders, Then the final figure shows immediately. [T-RW-WEB-049]
