---
code: S-RW-UI-011
title: "The player controls are icon buttons with accessible names"
type: UI
status: implemented
summary: "Previous, pause or resume, next, replay and close are icon BaseButtons in a glass bar, each named for assistive technology."
refs:
  - frontend/src/features/wrapped/components/PlayerControls.tsx
related:
  - S-RW-UI-005
  - S-RW-UI-001
tests:
  - T-RW-WEB-087
  - T-RW-WEB-088
  - T-RW-WEB-089
---

## Intent

A restyle of the story controls; the behaviour stays that of S-RW-UI-001.

## Rules

- R1 When the player controls render, each control shall be an icon button whose accessible name comes from the messages.
- R2 When the story is paused, the pause control shall be named Resume; otherwise it shall be named Pause.
- R3 When the controls render, they shall be reachable with `Tab` in the order previous, pause, next, close.

## Acceptance

- A1 (R1) Given the controls, When rendered, Then buttons named Previous, Pause, Next and Close exist. [T-RW-WEB-087]
- A2 (R2) Given `paused` true and false, When rendered, Then the name is Resume and Pause. [T-RW-WEB-088]
- A3 (R3) Given the controls, When `Tab` is pressed from the first one, Then the focus visits pause, next and close in order. [T-RW-WEB-089]

## Out of scope

- New player gestures or keys.
