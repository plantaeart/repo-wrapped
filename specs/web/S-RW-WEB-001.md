---
code: S-RW-WEB-001
title: "The app shell routes between the home and the wrapped page with messages"
type: WEB
status: implemented
summary: "Routes /, /wrapped/:id and a not-found page, all text coming from the typed messages catalogue."
refs:
  - frontend/src/App.tsx
  - frontend/src/AppRoutes.tsx
  - frontend/src/shared/i18n/messages.ts
related:
  - S-RW-DEV-004
tests:
  - T-RW-WEB-001
  - T-RW-WEB-002
  - T-RW-WEB-003
  - T-RW-WEB-004
---

## Intent

The frontend skeleton every feature plugs into: router, query client, typed messages.

## Rules

- R1 When the path is `/`, the app shall render the home page.
- R2 When the path is `/wrapped/<id>`, the app shall render the wrapped page for that id.
- R3 When the path matches no route, the app shall render a not-found page with a link to the home page.
- R4 When a message key is requested, the system shall return the English text; a key missing at compile time shall not build.

## Acceptance

- A1 (R1) Given the app at `/`, When rendered, Then the home page title from the messages is shown. [T-RW-WEB-001]
- A2 (R2) Given the app at `/wrapped/abc`, When rendered, Then the wrapped page receives the id `abc`. [T-RW-WEB-002]
- A3 (R3) Given the app at `/nope`, When rendered, Then the not-found text and a home link are shown. [T-RW-WEB-003]
- A4 (R4) Given a valid key, When `t` is called, Then it returns the catalogue text; an invalid key fails type-checking. [T-RW-WEB-004]

## Out of scope

- A second language.
