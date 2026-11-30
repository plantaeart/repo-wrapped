---
code: S-RW-DEV-004
title: "Web files declare one type each, with no magic numbers or raw UI text"
type: DEV
status: implemented
summary: "A web checker plus oxlint rules fail the web lint on a second type per file, a magic number or raw UI text."
refs:
  - .agents/skills/rw-architecture/scripts/onetype/web.ts
  - frontend/.oxlintrc.json
related:
  - S-RW-DEV-002
tests:
  - T-RW-DEV-004
  - T-RW-DEV-005
  - T-RW-DEV-006
  - T-RW-DEV-007
---

## Intent

The same strict rules as the Go side, for TypeScript: one class, interface, type alias or component per file; no magic number; no visible string outside the messages file.

## Rules

- R1 When a non-test `.ts` or `.tsx` file declares more than one top-level interface, type alias, class, enum or exported component, the checker shall report the file and the names and exit 1.
- R2 When a file holds one type and the values built for it (an enum-like `as const` object and its derived type), the checker shall accept it.
- R3 When the checker runs on `frontend/src`, the system shall report no violation.
- R4 When a `.tsx` file contains JSX text or a string attribute that is visible text, the web lint shall fail.

## Acceptance

- A1 (R1) Given a file with two interfaces, When the checker runs, Then it exits 1 naming both. [T-RW-DEV-004]
- A2 (R2) Given `export const X = {...} as const; export type X = ...`, When the checker runs, Then it reports nothing. [T-RW-DEV-005]
- A3 (R3) Given the real frontend tree, When the checker runs, Then it exits 0. [T-RW-DEV-006]
- A4 (R4) Given a component with a raw label, When `just lint-web` runs on it, Then it fails. [T-RW-DEV-007]

## Decisions

- D1 Tooling check: oxlint has `no-magic-numbers`, `max-classes-per-file`, `react/no-multi-comp` and `react/jsx-no-literals`; the last one flags JSX text, but its attribute option flags every string attribute (`className`, `href`), so the checker reports only the visible-text attributes (`title`, `alt`, `placeholder`, `aria-label`, `aria-description`, `label`). Why: R4 must not forbid CSS class names.
- D2 The checker parses with `oxc-parser`, not the `typescript` package. Why: the current TypeScript release is the native compiler and has no JavaScript parsing API.
- D3 `oxfmt` is not on the dev shell PATH, so `just fmt` formats the web code with `prettier` (a `frontend` dev dependency).
