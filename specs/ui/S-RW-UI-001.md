---
code: S-RW-UI-001
title: "The story player plays slides in order with progress, pause and navigation"
type: UI
status: implemented
summary: "Slides advance on a timer with segmented progress bars; click, keys and swipe navigate, space pauses, the last slide offers replay."
refs:
  - frontend/src/features/wrapped/components/StoryPlayer.tsx
  - frontend/src/features/wrapped/hooks/useStoryPlayer.ts
  - frontend/src/features/wrapped/hooks/useReducedMotion.ts
related:
  - S-RW-WEB-007
tests:
  - T-RW-WEB-033
  - T-RW-WEB-034
  - T-RW-WEB-035
  - T-RW-WEB-036
  - T-RW-WEB-037
  - T-RW-WEB-038
  - T-RW-WEB-039
  - T-RW-WEB-056
---

## Intent

The "Wrapped" feel: full-screen slides that advance by themselves, with the controls people expect from stories.

## Rules

- R1 When the player starts, it shall show the first slide and one progress segment per slide, the current one filling over the slide duration.
- R2 When the slide duration elapses, the player shall show the next slide, and stop on the last one.
- R3 When the right half of the screen is clicked or `ArrowRight` is pressed, the player shall go forward; the left half or `ArrowLeft` goes back, never before the first slide.
- R4 When `Space` is pressed or the pointer is held, the player shall pause the timer and resume on release or a second press.
- R5 When the last slide is shown, the player shall offer a replay action that returns to the first slide.
- R6 When the user prefers reduced motion, the player shall not animate transitions and shall not auto-advance.

## Invariants

- I1 Every control has an accessible name from the messages and is reachable with the keyboard.

## Acceptance

- A1 (R1) Given three slides, When it starts, Then three segments show and the first is active. [T-RW-WEB-033]
- A2 (R2) Given fake timers, When the duration elapses twice, Then the third slide shows and no further advance happens. [T-RW-WEB-034]
- A3 (R3) Given the second slide, When left is pressed twice, Then the first slide shows. [T-RW-WEB-035]
- A4 (R4) Given a running timer, When Space is pressed, Then time stops advancing until Space is pressed again. [T-RW-WEB-036]
- A5 (R5) Given the last slide, When Replay is pressed, Then the first slide shows. [T-RW-WEB-037]
- A6 (R6) Given reduced motion, When the duration elapses, Then the slide has not changed. [T-RW-WEB-038]
- A8 (R3, R4) Given the first slide, When the right half is clicked and then the left half, Then the second then the first slide shows; the release of a hold longer than the tap limit moves nothing. [T-RW-WEB-056]
- A7 (I1) Given the player, When controls are queried by role and name, Then every one is found. [T-RW-WEB-039]
