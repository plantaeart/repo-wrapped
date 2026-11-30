---
code: S-RW-UI-006
title: "BaseSelect is a searchable listbox with keyboard support"
type: UI
status: implemented
summary: "BaseSelect opens a listbox of options with an optional search, arrow keys, Enter, Escape and outside click, following the combobox pattern."
refs:
  - frontend/src/shared/ui/tokens.css
related:
  - S-RW-UI-005
tests:
  - T-RW-WEB-063
  - T-RW-WEB-064
  - T-RW-WEB-065
  - T-RW-WEB-066
  - T-RW-WEB-067
  - T-RW-WEB-068
---

## Intent

The dropdown used by the search bar. It replaces the radio list of contributors; options may carry an avatar and a secondary text.

## Rules

- R1 When a BaseSelect renders closed, it shall show the label of the selected option, or its placeholder, on a trigger with `aria-haspopup="listbox"` and `aria-expanded` false.
- R2 When the trigger is clicked, or `Enter` or `ArrowDown` is pressed on it, the BaseSelect shall open a list with one `option` per entry and mark the selected one `aria-selected`.
- R3 When the BaseSelect is searchable and the user types, it shall list only the options whose label contains the text, ignoring case, and show an empty message when none matches.
- R4 When `ArrowDown` or `ArrowUp` is pressed in the open list, the active option shall move (`aria-activedescendant`); when `Enter` is pressed, the BaseSelect shall call `onChange` with the active option value, close, and give the focus back to the trigger.
- R5 When `Escape` is pressed, the user clicks outside or the focus leaves it, the BaseSelect shall close without calling `onChange`; `Escape` shall not reach the elements around it.
- R6 While a BaseSelect is disabled, it shall not open.

## Acceptance

- A1 (R1) Given a selected value and then none, When rendered, Then the label and then the placeholder show, with the ARIA attributes. [T-RW-WEB-063]
- A2 (R2) Given three options, When the trigger is clicked, Then three options show and the selected one is `aria-selected`; `Enter` and `ArrowDown` also open it. [T-RW-WEB-064]
- A3 (R3) Given searchable and three options, When `oct` is typed, Then only matching options remain; When `zzz` is typed, Then the empty message shows. [T-RW-WEB-065]
- A4 (R4) Given an open list with no selection, When `ArrowDown` and `Enter` are pressed, Then `onChange` got the second option, the list is closed and the trigger has the focus. [T-RW-WEB-066]
- A5 (R5) Given an open list, When `Escape` is pressed, a click lands outside, or `Tab` moves the focus away, Then it closes, `onChange` was not called and `Escape` did not reach the parent. [T-RW-WEB-067]
- A6 (R6) Given `disabled`, When the trigger is clicked or `Enter` is pressed, Then the list stays closed. [T-RW-WEB-068]

## Decisions

- D1 The search box of the list is part of the open list (not the trigger), so the trigger stays a button.

## Out of scope

- Multiple selection, grouping and virtualised lists: the contributor list is capped by the API.
