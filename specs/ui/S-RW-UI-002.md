---
code: S-RW-UI-002
title: "The slide registry maps highlight kinds to slides, with intro and outro"
type: UI
status: implemented
summary: "Each HighlightKind has a slide component; unknown kinds are skipped; an intro and an outro frame the story, global or per user."
refs:
  - frontend/src/features/wrapped/slides/buildSlides.ts
  - frontend/src/features/wrapped/slides/slideDefinitions.ts
  - frontend/src/features/wrapped/slides/IntroSlide.tsx
  - frontend/src/features/wrapped/slides/parts/DecodeName.tsx
  - frontend/src/features/wrapped/slides/OutroSlide.tsx
  - frontend/src/features/wrapped/slides/slideKind.ts
related:
  - S-RW-UI-001
  - S-RW-ANALYSIS-001
tests:
  - T-RW-WEB-040
  - T-RW-WEB-041
  - T-RW-WEB-042
  - T-RW-WEB-136
  - T-RW-WEB-139
  - T-RW-WEB-147
  - T-RW-WEB-205
  - T-RW-WEB-211
  - T-RW-WEB-212
---

## Intent

How a `Wrapped` becomes a list of slides.

## Rules

- R1 When a Wrapped is received, the registry shall build one slide per highlight, in the order received, between the intro and the outro.
- R2 If a highlight kind has no slide, the registry shall skip it.
- R3 When the Wrapped is for one user, the intro shall greet that user by name and avatar; when global, it shall name the repository.
- R4 When the outro renders, it shall show the repository and a link to start another Wrapped (S-RW-UI-019).
- R5 When a slide kind exists, it shall be declared once, in one definition holding its theme, its transition, its scene, its text and its recap entry, listed in a registry that has an entry for every highlight kind.
- R6 When the intro renders, it shall show the repository name centered, revealed by decoding scrambled letters into the real name; assistive technology shall read the real name once, never the scrambled glyphs, and with reduced motion the real name shall show at once.
- R7 When the Wrapped has a period, the intro and the outro shall print it as a label; without a period they print none.
- R8 When the period label is built, it shall show the last day included, not the exclusive end, and say `Since` or `Until` for an open side.

## Acceptance

- A1 (R1) Given three highlights, When slides are built, Then the list is intro, three slides, outro. [T-RW-WEB-040]
- A2 (R2) Given a highlight of an unknown kind, When slides are built, Then it is absent and the others remain. [T-RW-WEB-041]
- A3 (R3) Given each mode, When the intro renders, Then the matching text shows. [T-RW-WEB-042]
- A4 (R4) Given the outro, When rendered, Then the link to the home page shows. [T-RW-WEB-136]
- A5 (R5) Given every highlight kind, When the definitions are read, Then each is declared once with its theme, its transition, its scene, its text and its recap entry. [T-RW-WEB-139]
- A6 (R6) Given the intro, When rendered with and without reduced motion, Then the real name is readable once by its accessible text and, when motion is reduced, shown at once. [T-RW-WEB-147]
- A7 (R7) Given a story with a period, When the intro and the outro render, Then each prints the period label, and the intro prints none when there is no period. [T-RW-WEB-211, T-RW-WEB-212]
- A8 (R8) Given a period from Jan 1 to the exclusive end Jan 1 of the next year, only a start, only an end and no period, When labelled, Then the labels end on the last included day (`Jan 1, 2025 – Dec 31, 2025`, `Since Jan 1, 2025`, `Until Feb 28, 2025`) and there is none without a period. [T-RW-WEB-205]
