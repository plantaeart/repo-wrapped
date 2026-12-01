---
code: S-RW-UI-014
title: "Wrapped slides are declared and laid out by shared primitives"
type: UI
status: implemented
summary: "A slide kind's gradient is named from its kind; the frame lays out its text editorially, reveals it in steps and enters by direction."
refs:
  - frontend/src/features/wrapped/slides/SlideFrame.tsx
  - frontend/src/features/wrapped/slides/slideThemeOf.ts
  - frontend/src/features/wrapped/slides/useCountUp.ts
  - frontend/src/features/wrapped/components/StoryPlayer.tsx
related:
  - S-RW-UI-001
  - S-RW-UI-002
  - S-RW-UI-013
  - S-RW-UI-015
tests:
  - T-RW-WEB-100
  - T-RW-WEB-101
  - T-RW-WEB-102
  - T-RW-WEB-103
  - T-RW-WEB-104
  - T-RW-WEB-105
  - T-RW-WEB-048
---

## Intent

A slide is data plus text: the picture comes from its scene (S-RW-UI-015), the motion of the text from shared primitives, so a slide is tuned or added without writing animation code.

## Rules

- R1 When a slide kind exists, its gradient variables shall be named from the kind, in the theme file.
- R2 When a slide frame renders, it shall show the title and its children; the frame shall be a plain column with the text at the start side and the bottom, over its scene.
- R3 When a slide frame renders, it shall reveal the title and each child in order, each with a step number one above the previous.
- R4 When the user prefers reduced motion, the frame shall render every element at its final state with no reveal.
- R5 When the player moves to another slide, the new text shall enter from the side the player moved toward.
- R6 When a figure counts up, it shall decelerate toward its final value and end on it exactly.
- R7 When the activity clock slide renders, it shall still list the 24 hours with their counts for assistive technology.

## Acceptance

- A1 (R1) Given every slide kind, When its gradient variables are named, Then they are `--slide-<kind>-from` and `--slide-<kind>-to`. [T-RW-WEB-103]
- A2 (R2) Given a frame with two children, When rendered, Then the heading and both children show. [T-RW-WEB-100]
- A3 (R3) Given a frame with two children, When rendered, Then the steps read 0 (title), 1 and 2 in document order. [T-RW-WEB-101]
- A4 (R4) Given reduced motion, When a frame renders, Then it is marked still and no element carries a step. [T-RW-WEB-102]
- A5 (R5) Given the first slide, When next then previous is pressed, Then the slide is marked forward then back. [T-RW-WEB-104]
- A6 (R6) Given the easing, When sampled from 0 to 1, Then it never decreases, starts at 0, ends at 1, and is above the straight line at the middle. [T-RW-WEB-105]
- A7 (R7) Given the activity clock data, When rendered, Then 24 list items show their hour and count names and exactly one is current. [T-RW-WEB-048]

## Decisions

- D1 Text motion is CSS keyframes driven by a step variable, with delays and durations as tokens in `tokens.css`; only the slide direction needs script.
- D2 The text starts after the transition has begun, so the two do not fight.

## Out of scope

- Per-slide custom timing; every slide uses the same step spacing.
