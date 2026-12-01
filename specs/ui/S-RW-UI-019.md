---
code: S-RW-UI-019
title: "The last slide recaps every highlight and offers another Wrapped"
type: UI
status: implemented
summary: "The centered outro names the repository, shows one recap card per highlight in a grid, and offers another Wrapped as a button."
refs:
  - frontend/src/features/wrapped/slides/OutroSlide.tsx
  - frontend/src/features/wrapped/slides/parts/RecapGrid.tsx
  - frontend/src/features/wrapped/slides/parts/RecapCard.tsx
  - frontend/src/shared/ui/base/BaseLinkButton.tsx
related:
  - S-RW-UI-002
  - S-RW-UI-005
  - S-RW-UI-010
  - S-RW-UI-018
tests:
  - T-RW-WEB-135
  - T-RW-WEB-136
---

## Intent

The story ends by wrapping everything up: what the repository is, the one number that sums up each slide, and a way to start again.

## Rules

- R1 When the outro renders, it shall show the repository name and say it was wrapped.
- R2 When the outro renders, it shall show one recap card for each highlight that has a recap entry, in story order, each with a hidden icon, a value and a label.
- R3 When the outro renders, it shall offer another Wrapped as a link with the look of a button, named from the messages.

## Acceptance

- A1 (R1, R3) Given a Wrapped, When the outro renders, Then the repository name and the button-like link to the home page show. [T-RW-WEB-136]
- A2 (R2) Given three highlights, When the outro renders, Then three cards show in the order of the highlights with their values. [T-RW-WEB-135]

## Decisions

- D1 The recap is built from the highlights by their definitions (S-RW-UI-002 R5), so a new highlight adds its card by declaring its recap entry.
- D2 The outro content is centered; the cards form a grid of two columns on a narrow area and three on a wide one, chosen by the width of the area, with no hero card: every highlight weighs the same.

## Out of scope

- Sharing or exporting the recap.
