---
code: S-RW-UI-018
title: "Slide parts show the figures of a slide as a hero number and chips"
type: UI
status: implemented
summary: "HeroNumber, StatChip, DateBadge and RangeChip are the shared pieces every slide text is built from."
refs:
  - frontend/src/features/wrapped/slides/parts/HeroNumber.tsx
  - frontend/src/features/wrapped/slides/parts/StatChip.tsx
  - frontend/src/features/wrapped/slides/parts/DateBadge.tsx
  - frontend/src/features/wrapped/slides/parts/RangeChip.tsx
related:
  - S-RW-UI-014
  - S-RW-UI-003
  - S-RW-UI-004
tests:
  - T-RW-WEB-131
  - T-RW-WEB-132
  - T-RW-WEB-133
  - T-RW-WEB-134
---

## Intent

The bottom-left of each slide is built from a few parts, so the slides look related and a new slide composes them instead of inventing markup.

## Rules

- R1 When a HeroNumber renders, it shall show the figure counting up to its value, followed by its unit when it has one; with reduced motion it shall show the final figure at once.
- R2 When a StatChip renders, it shall pair a label with a value as the term and the description of a description list.
- R3 When a DateBadge renders, it shall show the weekday, the day of the month and the month and year of the date as a calendar leaf, inside a `time` element carrying the date.
- R4 When a RangeChip renders, it shall show the first and the last day joined by an arrow, each in a `time` element.

## Acceptance

- A1 (R1) Given reduced motion, a value and a unit, When rendered, Then the final figure and the unit show. [T-RW-WEB-132]
- A2 (R2) Given a label and a value, When rendered, Then the term and the description exist with that text. [T-RW-WEB-133]
- A3 (R3) Given 28 September 2026, When rendered, Then a `time` element carries the date and the weekday, the day 28 and the month and year show. [T-RW-WEB-131]
- A4 (R4) Given two dates, When rendered, Then two `time` elements show the formatted dates in order. [T-RW-WEB-134]

## Decisions

- D1 Dates are read in UTC, the day the analysis counts in.
- D2 The speed effect of a hero number (skew and blur braking to a stop) is a variant of HeroNumber, motion in CSS only.

## Out of scope

- Per-slide spacing: the frame owns the layout.
