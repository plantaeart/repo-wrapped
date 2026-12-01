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
  - S-RW-WEB-008
  - S-RW-WEB-005
  - S-RW-WEB-006
tests:
  - T-RW-WEB-082
  - T-RW-WEB-083
  - T-RW-WEB-084
  - T-RW-WEB-085
  - T-RW-WEB-086
  - T-RW-WEB-095
  - T-RW-WEB-096
  - T-RW-WEB-110
  - T-RW-WEB-111
  - T-RW-WEB-213
  - T-RW-WEB-214
  - T-RW-WEB-220
  - T-RW-WEB-221
---

## Intent

The same product rules as before (URL check, contributors, global by default, token in sessionStorage) in one floating bar instead of a two-step form.

## Rules

- R1 While no contributors are loaded (none yet, or another repository is loading), the contributor select, the period control and the Wrap it button shall be disabled.
- R2 When the contributors of a repository load, the select shall be enabled with the whole repository selected, and the repository name shall show in a panel above the bar.
- R3 When the URL field is edited after contributors were loaded, the Wrap it button shall be disabled until the edited URL is loaded.
- R4 When the token key button is pressed, the bar shall open a modal with the token field, its help and a clear action; closing it shall return the focus to the key button.
- R5 If the API answers `provider.authRequired`, the bar shall open that modal by itself, with the explanation.
- R6 When the token modal opens, the field shall be masked and a show/hide button shall toggle it, exposing its state with `aria-pressed`.
- R7 When the Validate button of the token modal is pressed, the bar shall close the modal and, if a repository URL was submitted, load its contributors again.
- R8 When the repository name shows, it shall be a component that dims the owner and stresses the name, appears letter by letter with a frost effect, and sits centered in a panel that fits the name.
- R9 When the contributors have loaded, the bar shall offer a period control (all time, a year, a month or a custom range), its select and its year, month and date fields enabled exactly when the contributor select is, so a disabled control never changes the period; Wrap it shall send the chosen period, and loading another repository shall reset the control to all time.
- R10 If the chosen period is invalid (start after end), the bar shall show a message and disable Wrap it.

## Acceptance

- A1 (R1) Given a fresh bar, When rendered, Then the contributor select and the button are disabled. [T-RW-WEB-082]
- A2 (R2) Given a successful load, When it ends, Then the select is enabled on the whole repository and the summary panel shows. [T-RW-WEB-083]
- A3 (R3) Given loaded contributors, When the URL text changes, Then the button is disabled; When the new URL loads, Then it is enabled. [T-RW-WEB-084]
- A4 (R4) Given the bar, When the key button is pressed, Then the modal with the token field shows; When it closes, Then the key button has the focus. [T-RW-WEB-085]
- A5 (R5) Given a `provider.authRequired` problem, When the load fails, Then the modal is open with the explanation. [T-RW-WEB-086]
- A6 (R6) Given the token modal, When the show button is pressed, Then the field is readable and the button reports pressed; When it is pressed again, Then the field is masked. [T-RW-WEB-095]
- A7 (R7) Given a typed token and the loaded repository, When Validate is pressed, Then the modal closes and the contributors are requested again with the token. [T-RW-WEB-096]
- A8 (R2, R8) Given a loaded repository with a description, When the panel shows, Then it holds the repository name as one readable text and not the description. [T-RW-WEB-111]
- A9 (R8) Given the name, When it renders, Then every letter is hidden from assistive technology while the whole name has one accessible text; with reduced motion no letter animates. [T-RW-WEB-110]
- A10 (R9) Given loaded contributors and a custom period typed into the bar, When Wrap it is pressed, Then the job is posted with that period; When another repository is submitted, Then the period is back on all time. [T-RW-WEB-213]
- A11 (R10) Given a custom start after the end, When both are typed, Then the invalid-period message shows and Wrap it is disabled. [T-RW-WEB-214]
- A12 (R1, R9) Given a fresh bar, When rendered, Then the period select is disabled and opens nothing when pressed; When the contributors load, Then it is enabled. [T-RW-WEB-220]
- A13 (R1, R9) Given a custom period typed after a load, When another repository is submitted and still loading, Then the period select and its date fields are disabled. [T-RW-WEB-221]

## Decisions

- D1 Presentation changes only: the rules of S-RW-WEB-004, S-RW-WEB-005 and S-RW-WEB-006 keep their meaning, their tests are rewritten for the new elements (see `plans/spec-updates.md`).

## Out of scope

- Recent repositories and URL autocomplete.
