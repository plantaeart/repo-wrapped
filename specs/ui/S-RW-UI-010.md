---
code: S-RW-UI-010
title: "The search bar loads a repository, picks a contributor and starts"
type: UI
status: implemented
summary: "One bar holds the URL, the contributor select and the Wrap it button; the token lives in a modal that opens when GitHub needs it."
refs:
  - frontend/src/features/home/components/RepoSearchBar.tsx
  - frontend/src/features/home/components/ContributorSelect.tsx
  - frontend/src/features/home/components/TokenModal.tsx
related:
  - S-RW-UI-006
  - S-RW-UI-007
  - S-RW-WEB-004
  - S-RW-WEB-005
  - S-RW-WEB-006
tests:
  - T-RW-WEB-082
  - T-RW-WEB-083
  - T-RW-WEB-084
  - T-RW-WEB-085
  - T-RW-WEB-086
---

## Intent

The same product rules as before (URL check, contributors, global by default, token in sessionStorage) in one floating bar instead of a two-step form.

## Rules

- R1 While no contributors are loaded, the contributor select and the Wrap it button shall be disabled.
- R2 When the contributors of a repository load, the select shall be enabled with the whole repository selected, and the repository summary shall show in a panel above the bar.
- R3 When the URL field is edited after contributors were loaded, the Wrap it button shall be disabled until the edited URL is loaded.
- R4 When the token key button is pressed, the bar shall open a modal with the token field, its help and a clear action; closing it shall return the focus to the key button.
- R5 If the API answers `provider.authRequired`, the bar shall open that modal by itself, with the explanation.

## Acceptance

- A1 (R1) Given a fresh bar, When rendered, Then the select and the button are disabled. [T-RW-WEB-082]
- A2 (R2) Given a successful load, When it ends, Then the select is enabled on the whole repository and the summary panel shows. [T-RW-WEB-083]
- A3 (R3) Given loaded contributors, When the URL text changes, Then the button is disabled; When the new URL loads, Then it is enabled. [T-RW-WEB-084]
- A4 (R4) Given the bar, When the key button is pressed, Then the modal with the token field shows; When it closes, Then the key button has the focus. [T-RW-WEB-085]
- A5 (R5) Given a `provider.authRequired` problem, When the load fails, Then the modal is open with the explanation. [T-RW-WEB-086]

## Decisions

- D1 Presentation changes only: the rules of S-RW-WEB-004, S-RW-WEB-005 and S-RW-WEB-006 keep their meaning, their tests are rewritten for the new elements (see `plans/spec-updates.md`).

## Out of scope

- Recent repositories and URL autocomplete.
