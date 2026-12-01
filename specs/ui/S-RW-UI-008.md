---
code: S-RW-UI-008
title: "The animated git-graph background is decorative and calm"
type: UI
status: implemented
summary: "Branches and commit dots animate slowly behind the page; hidden from assistive tech, still on reduced motion, paused when hidden."
refs:
  - frontend/src/shared/ui/useReducedMotion.ts
related:
  - S-RW-UI-005
tests:
  - T-RW-WEB-074
  - T-RW-WEB-075
  - T-RW-WEB-076
  - T-RW-WEB-097
  - T-RW-WEB-077
---

## Intent

The page background of the home and the wrapped states: branch lines drift and commit dots travel along them. No image file.

## Rules

- R1 When the background renders, it shall be an SVG hidden from assistive technology, with no focusable element, that does not capture the pointer.
- R2 When the same size and seed are given, the graph geometry shall be identical, and every commit dot shall lie on one of its branches.
- R3 When the user prefers reduced motion, the background shall render one static frame and start no animation.
- R4 While the document is hidden, the animation shall pause, and it shall resume when the document is visible again.
- R5 When the animation starts, the travelling dots shall all be visible at once, each at its own point of its trip, and each trip shall repeat without a visible jump; every period of the background shall divide one loop length.

## Acceptance

- A1 (R1) Given the background, When rendered, Then the SVG has `aria-hidden` and contains no focusable element. [T-RW-WEB-074]
- A2 (R2) Given a size and a seed, When the graph is built twice, Then both results are equal and each dot lies on a branch point list. [T-RW-WEB-075]
- A3 (R3) Given reduced motion, When rendered, Then no animated element is present and the frame is static. [T-RW-WEB-076]
- A4 (R4) Given a running animation, When `visibilitychange` reports hidden and then visible, Then the animation is paused and then resumed. [T-RW-WEB-077]
- A5 (R5) Given the traveler trips, When built, Then every trip starts already under way (a phase before its own start), the trips differ in phase, and every duration divides the loop length. [T-RW-WEB-097]

## Decisions

- D1 The geometry is a pure function (`buildGitGraph(width, height, seed)`); the component only animates it with Motion.

## Out of scope

- A user setting to turn the animation off: the system preference is the switch.
