---
code: S-RW-UI-020
title: "The languages slide shows each share as a ranked row with a meter"
type: UI
status: implemented
summary: "The top language is a hero percentage and each language a row with a swatch, a share meter and its percentage; other is last."
refs:
  - frontend/src/features/wrapped/slides/parts/LanguageShares.tsx
  - frontend/src/features/wrapped/slides/languageRows.ts
related:
  - S-RW-UI-004
  - S-RW-UI-018
tests:
  - T-RW-WEB-142
  - T-RW-WEB-143
---

## Intent

A percentage is easier to read as a bar next to a name than as a line of text; the colors match the blobs the scene draws.

## Rules

- R1 When the language rows are built, they shall keep the ranking received, put `other` last, fill each meter to the true share (percent over a hundred) and color each language by its rank, `other` with its own muted color.
- R2 When the language shares render, they shall show the top language as a hero percentage and one row per language with a meter named by the language and exposing its percentage, `other` shown by its translated name.

## Acceptance

- A1 (R1) Given languages with `other` in the middle, When the rows are built, Then `other` is last, the others keep their order, the meters hold the shares and the colors follow the rank. [T-RW-WEB-142]
- A2 (R2) Given three languages, When rendered, Then the hero shows the top percentage and language, and each language has a meter with its value and a maximum of 100. [T-RW-WEB-143]

## Decisions

- D1 The meter is filled to the true share, not relative to the top language: a small language looks small.

## Out of scope

- Bytes of code: the highlight carries them, the slide shows only shares.
