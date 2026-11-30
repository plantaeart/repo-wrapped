---
code: S-RW-UI-007
title: "BaseModal and BasePanel give dialogs and surfaces one look"
type: UI
status: implemented
summary: "BaseModal is a native dialog with title, close, Escape, backdrop dismissal and focus return; BasePanel is a labelled surface."
refs:
  - frontend/src/shared/ui/tokens.css
related:
  - S-RW-UI-005
tests:
  - T-RW-WEB-069
  - T-RW-WEB-070
  - T-RW-WEB-071
  - T-RW-WEB-072
  - T-RW-WEB-073
---

## Intent

The container components of the kit: a modal for secondary tasks (the token) and a panel for grouped content (summary, progress, failure).

## Rules

- R1 When a BaseModal is open, it shall be a modal dialog named by its title, with the focus inside it.
- R2 When `Escape` is pressed, the close button is clicked or the backdrop is clicked, the BaseModal shall call `onClose` once.
- R3 When a BaseModal closes, the focus shall return to the element that had it before the modal opened.
- R4 While a BaseModal is not open, its content shall not be in the accessibility tree.
- R5 When a BasePanel renders with a title, it shall be a region named by that title and show its children; without a title it shall be a plain container.

## Acceptance

- A1 (R1) Given an open modal with a title, When rendered, Then a dialog named by the title exists and the focus is inside it. [T-RW-WEB-069]
- A2 (R2) Given an open modal, When `Escape`, the close button and the backdrop are used in turn, Then `onClose` is called once for each. [T-RW-WEB-070]
- A3 (R3) Given a button that opened the modal, When it closes, Then that button has the focus. [T-RW-WEB-071]
- A4 (R4) Given `open` false, When rendered, Then the content is not found by role or text. [T-RW-WEB-072]
- A5 (R5) Given a panel with a title and one without, When rendered, Then the first is a region of that name, the second has no region role. [T-RW-WEB-073]

## Decisions

- D1 The modal uses the native `dialog` element and `showModal`: focus trap, top layer and `Escape` come from the platform.

## Out of scope

- Stacked modals and a toast system.
