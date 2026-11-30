---
code: S-RW-UI-009
title: "The home hero presents the product"
type: UI
status: implemented
summary: "The home page opens with one headline whose last word is the accent, three feature pills and a static line of what the story holds."
refs:
  - frontend/src/features/home/components/HomePage.tsx
related:
  - S-RW-UI-008
  - S-RW-WEB-004
tests:
  - T-RW-WEB-078
  - T-RW-WEB-079
  - T-RW-WEB-080
  - T-RW-WEB-081
---

## Intent

The first screen: a title, what you get, and the bar below it (spec S-RW-UI-010).

## Rules

- R1 When the home page renders, it shall show exactly one level-one heading, with its accent word in its own element.
- R2 When the home page renders, it shall show three pills: longest streak, busiest day and night owl or early bird.
- R3 When the home page renders, it shall show a line stating the number of highlight kinds the story holds and that it is one story; the number shall be the count of `HighlightKind`.
- R4 When the home page renders, its content shall be inside the `main` landmark, over the animated background.

## Acceptance

- A1 (R1) Given the page, When rendered, Then one heading exists and the accent word is a separate element of it. [T-RW-WEB-078]
- A2 (R2) Given the page, When rendered, Then the three pill texts show. [T-RW-WEB-079]
- A3 (R3) Given the page, When rendered, Then the line shows the count equal to the number of `HighlightKind` values. [T-RW-WEB-080]
- A4 (R4) Given the page, When rendered, Then the heading is inside `main` and the background is present. [T-RW-WEB-081]

## Decisions

- D1 The headline is "Your Repo, Wrapped" with "Wrapped" as the accent word. English only: one message catalogue.

## Out of scope

- Social proof numbers: no backend data feeds the hero.
