---
code: S-RW-WEB-004
title: "The home form checks the repo URL and loads the contributors"
type: WEB
status: implemented
summary: "Pasting a repo URL and submitting loads the contributors; a bad URL is flagged before any call and API problems show a mapped message."
refs:
  - AGENTS.md
related:
  - S-RW-WEB-002
  - S-RW-API-003
tests:
  - T-RW-WEB-015
  - T-RW-WEB-016
  - T-RW-WEB-017
  - T-RW-WEB-018
---

## Intent

The first screen of the product: one field, one button, clear errors.

## Rules

- R1 When the field is empty or does not look like a repository URL, the form shall show a message and make no API call.
- R2 When a plausible URL is submitted, the form shall call the contributors endpoint and show a loading state.
- R3 If the API answers a problem, the form shall show the message mapped to its code, and keep the field value.
- R4 When the contributors load, the form shall show the repository name and the contributor select.

## Acceptance

- A1 (R1) Given an empty field and `hello`, When the form is submitted, Then a message shows and no request is sent. [T-RW-WEB-015]
- A2 (R2) Given a pending request, When the form is submitted, Then the button is disabled and a loading label shows. [T-RW-WEB-016]
- A3 (R3) Given problems `repo.notFound` and `provider.rateLimited`, When submitted, Then each shows its own message and the URL stays. [T-RW-WEB-017]
- A4 (R4) Given a successful answer, When submitted, Then the repository name is shown and the contributor select is enabled. [T-RW-WEB-018]
