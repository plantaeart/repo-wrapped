---
code: S-RW-UI-013
title: "Colors and typography live in two shared theme files"
type: UI
status: implemented
summary: "Every color is a variable of theme/colors.css and every font value one of theme/typography.css; no component hardcodes either."
refs:
  - frontend/src/shared/ui/theme/colors.css
  - frontend/src/shared/ui/theme/typography.css
  - frontend/src/shared/ui/tokens.css
related:
  - S-RW-UI-005
tests:
  - T-RW-WEB-098
  - T-RW-WEB-099
---

## Intent

One palette and one type scale that any component reuses, so a look is changed in one place.

## Rules

- R1 When a style needs a color, it shall use a variable defined in `theme/colors.css`; no other stylesheet or component source contains a hexadecimal, `rgb()` or `hsl()` color literal.
- R2 When a style needs a font family, size, weight, line height or letter spacing, it shall use a variable or a text class defined in `theme/typography.css`; no other stylesheet contains a literal value for them.
- R3 When the application starts, it shall load both theme files before any component stylesheet.

## Acceptance

- A1 (R1) Given every stylesheet and component source of the frontend, When scanned, Then no color literal appears outside `theme/colors.css`. [T-RW-WEB-098]
- A2 (R2, R3) Given every stylesheet of the frontend, When scanned, Then no font family, size, weight, line height or letter spacing literal appears outside `theme/typography.css`, and `main.tsx` imports both theme files. [T-RW-WEB-099]

## Decisions

- D1 Spacing, radius, size and motion tokens stay in `tokens.css`: they are layout, not theme.
- D2 The guard is a test, so a literal added later fails the build.
