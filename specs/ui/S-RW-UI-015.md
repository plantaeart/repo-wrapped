---
code: S-RW-UI-015
title: "The wrapped story draws its slide scenes on one PixiJS canvas"
type: UI
status: implemented
summary: "One canvas behind the story draws each slide scene and its own transition; with no WebGL or reduced motion there is no canvas."
refs:
  - frontend/src/features/wrapped/stage/PixiStage.tsx
  - frontend/src/features/wrapped/stage/canvasSupport.ts
  - frontend/src/features/wrapped/stage/createTransition.ts
  - frontend/src/features/wrapped/stage/project3d.ts
  - frontend/src/features/wrapped/components/StoryPlayer.tsx
related:
  - S-RW-UI-001
  - S-RW-UI-014
  - S-RW-UI-016
tests:
  - T-RW-WEB-112
  - T-RW-WEB-113
  - T-RW-WEB-114
  - T-RW-WEB-115
---

## Intent

Scenes that move in ways CSS cannot: particles, polar charts, perspective. The text stays in the page; the canvas is decoration.

## Rules

- R1 When the slide changes, the canvas shall play the transition declared by the new slide's kind, and when it ends only the new scene shall remain.
- R2 If the browser offers no WebGL, or the user prefers reduced motion, the player shall not create the canvas, and each slide shall paint its own gradient behind its text.
- R3 When a point in 3D is projected, the projection shall follow the camera rotation and a perspective divide, so that nearer points are larger and the same input gives the same output.

## Acceptance

- A1 (R2) Given a browser whose canvas offers no WebGL, When canvas support is asked, Then it is false; Given reduced motion, Then it is false. [T-RW-WEB-112]
- A2 (R1) Given every transition, When driven from progress 0 to 1, Then at 1 the old scene is removed and the new scene is fully visible and unmasked. [T-RW-WEB-113]
- A3 (R2) Given a story without canvas support, When a slide renders, Then its frame paints its own gradient; Given canvas support, Then it does not. [T-RW-WEB-114]
- A4 (R3) Given points at different depths and the same camera, When projected twice, Then the results are equal and the nearer point has the larger scale. [T-RW-WEB-115]

## Decisions

- D0 While the story plays, one canvas shared by all slides, hidden from assistive technology, shows the current scene and stops advancing it while the player is paused. A change of slide already under way still finishes. This needs WebGL, so it is checked by eye, not by a test.
- D1 Scenes are factories: given a size, the theme colors and the highlight data they return a container and an update function; the stage owns the application, the ticker and the transitions.
- D2 Depth is a small projection (rotate, tilt, perspective divide) drawn with 2D shapes: no 3D engine.
- D3 Pixi is loaded with the app, not lazily.

## Out of scope

- Drawing real information only on the canvas: scene text is decoration, the same values stay in the page (S-RW-UI-016 D3).
- A user switch for the canvas: the system preference is the switch.
