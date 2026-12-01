---
code: S-RW-UI-005
title: "Base button, input and chip are accessible building blocks"
type: UI
status: implemented
summary: "BaseButton, BaseInput and BaseChip wrap the native controls with variants, a loading state, linked labels, hints and errors."
refs:
  - frontend/src/shared/ui/tokens.css
related:
  - S-RW-DEV-004
tests:
  - T-RW-WEB-057
  - T-RW-WEB-058
  - T-RW-WEB-059
  - T-RW-WEB-060
  - T-RW-WEB-061
  - T-RW-WEB-062
  - T-RW-WEB-094
  - T-RW-WEB-107
  - T-RW-WEB-137
  - T-RW-WEB-225
---

## Intent

The smallest reusable controls of the UI kit. Every screen builds on them instead of styling raw `<button>` and `<input>`.

## Rules

- R1 When a BaseButton renders, it shall be a native `button` of type `button` unless a type is given, in the `primary`, `ghost` or `icon` variant.
- R2 While a BaseButton is loading, it shall be disabled and expose `aria-busy`.
- R3 When a BaseButton is the `icon` variant, its accessible name shall be the label it is given.
- R4 When a BaseInput renders with a label, the label shall name the input, and a hint or an error text shall be linked to it with `aria-describedby`; an error also sets `aria-invalid`.
- R5 When the user types in a BaseInput, it shall call `onChange` with the new string value.
- R6 When a BaseChip renders, it shall show its text, and its icon, if any, shall be hidden from assistive technology.
- R7 When a BaseInput is given a trailing control, it shall render that control inside the field, after the input.
- R8 When a BaseProgress renders, it shall be a `progressbar` named by its label, exposing its minimum, maximum and current value.
- R9 When a BaseLinkButton renders, it shall be a link to its target with the look of a button variant.
- R10 When a BaseProgress is given no value, it shall be a `progressbar` without a current value and show a looping fill that is still on reduced motion and paused while the tab is hidden.

## Acceptance

- A1 (R1) Given each variant and no type, When rendered, Then the element is a `button` of type `button`; Given `type=submit`, Then it is `submit`. [T-RW-WEB-057]
- A2 (R2) Given `loading`, When rendered, Then the button is disabled and `aria-busy` is true. [T-RW-WEB-058]
- A3 (R3) Given the `icon` variant and the label `Close`, When rendered, Then the button is found by the name `Close`. [T-RW-WEB-059]
- A4 (R4) Given a label, a hint and an error, When rendered, Then the input is found by its label, `aria-describedby` lists the hint and the error, and `aria-invalid` is true. [T-RW-WEB-060]
- A5 (R5) Given a BaseInput, When `abc` is typed, Then `onChange` received `abc`. [T-RW-WEB-061]
- A6 (R6) Given a chip with text and icon, When rendered, Then the text shows and the icon has `aria-hidden`. [T-RW-WEB-062]
- A7 (R7) Given a BaseInput with a trailing control, When rendered, Then the control is found next to the input and the input keeps its label. [T-RW-WEB-094]
- A8 (R8) Given a progress of 2 out of 6, When rendered, Then a progressbar with the given name exposes the min, max and current values. [T-RW-WEB-107]
- A9 (R9) Given a BaseLinkButton to a path, When rendered, Then it is a link to that path with the visible text, and it is not a `button` element. [T-RW-WEB-137]
- A10 (R10) Given a BaseProgress without a value, When rendered, Then the progressbar has no `aria-valuenow` and animates; with reduced motion it is still; with the tab hidden it is paused. [T-RW-WEB-225]

## Decisions

- D1 The kit lives in `frontend/src/shared/ui/base/`, one `Base*` component per file, styled with CSS modules and the design tokens only.
- D2 No headless UI library: the kit is hand-written on native elements.

## Out of scope

- A date picker, a textarea, a checkbox or a radio: added when a screen needs them.
