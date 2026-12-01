---
code: S-RW-UI-009
title: "The home hero presents the product"
type: UI
status: implemented
summary: "The home page opens with one headline whose last word is the accent and three feature pills, centered with the search bar."
refs:
  - frontend/src/features/home/components/HomePage.tsx
related:
  - S-RW-UI-008
  - S-RW-WEB-004
tests:
  - T-RW-WEB-078
  - T-RW-WEB-079
  - T-RW-WEB-081
---

## Intent

The first screen: a title, what you get, and the bar below it (spec S-RW-UI-010).

## Rules

- R1 When the home page renders, it shall show exactly one level-one heading, with its accent word in its own element.
- R2 When the home page renders, it shall show three pills: longest streak, busiest day and night owl or early bird.
- R3 When the home page renders, its content shall be inside the `main` landmark, over the animated background.

## Acceptance

- A1 (R1) Given the page, When rendered, Then one heading exists and the accent word is a separate element of it. [T-RW-WEB-078]
- A2 (R2) Given the page, When rendered, Then the three pill texts show. [T-RW-WEB-079]
- A3 (R3) Given the page, When rendered, Then the heading is inside `main` and the background is present. [T-RW-WEB-081]

## Decisions

- D1 The headline is "Your Repo, Wrapped" with "Wrapped" as the accent word. English only: one message catalogue.
- D2 The hero and the search bar form one column centered vertically on the page, so the repository panel sits mid-screen, not at the bottom edge.

## Out of scope

- Social proof numbers: no backend data feeds the hero.
