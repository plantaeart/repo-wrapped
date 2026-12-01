---
code: S-RW-WEB-006
title: "An optional GitHub token is kept for the session only"
type: WEB
status: implemented
summary: "A token field in a modal sends the token with the API calls that start work; it lives in sessionStorage and can be cleared."
refs:
  - AGENTS.md
related:
  - S-RW-WEB-002
  - S-RW-PROVIDER-007
tests:
  - T-RW-WEB-024
  - T-RW-WEB-025
  - T-RW-WEB-026
  - T-RW-WEB-027
---

## Intent

GitHub needs a token. The server may have one; a user may bring theirs (private repository, own rate limit). It is never written to localStorage and never shown back.

## Rules

- R1 When a token is entered, the app shall keep it in `sessionStorage` and send it with the following API calls.
- R2 When the token is cleared, the app shall remove it from `sessionStorage` and stop sending it.
- R3 If the API answers `provider.authRequired`, the app shall open the token modal with an explanation.

## Invariants

- I1 The token is masked by default, revealed only while the user asks for it, and is never written to `localStorage`, the URL or a log.

## Acceptance

- A1 (R1) Given a token entered, When contributors are loaded, Then the header carries it and `sessionStorage` holds it. [T-RW-WEB-024]
- A2 (R2) Given a stored token, When Clear is pressed, Then storage is empty and the next call has no header. [T-RW-WEB-025]
- A3 (R3) Given that problem, When the token modal receives it, Then the token modal opens and shows its help text. [T-RW-WEB-026]
- A4 (I1) Given a stored token, When the page renders, Then the input type is `password` and `localStorage` is empty. [T-RW-WEB-027]
