---
code: S-RW-WEB-005
title: "The contributor select chooses global or one user, then starts the job"
type: WEB
status: implemented
summary: "Global is the default choice; a contributor can be searched and picked; Start posts the job and opens its page."
refs:
  - AGENTS.md
related:
  - S-RW-WEB-004
  - S-RW-API-002
  - S-RW-WEB-008
tests:
  - T-RW-WEB-019
  - T-RW-WEB-020
  - T-RW-WEB-021
  - T-RW-WEB-022
  - T-RW-WEB-023
  - T-RW-WEB-055
  - T-RW-WEB-210
---

## Intent

"Everyone" or "one person": the only choice the product asks for.

## Rules

- R1 When the contributors load, the contributor select shall have the "whole repository" option selected.
- R2 When the user types in the search box, the select shall list only contributors whose login or name contains the text, ignoring case.
- R3 When a contributor is chosen and Start is pressed, the form shall start a job with that login and navigate to its page.
- R4 When the global option is chosen and Start is pressed, the form shall start a job without a login.
- R5 If starting the job fails, the form shall show the mapped message and stay on the home page.
- R6 When a period is chosen and Start is pressed, the form shall start the job with its `from` and/or `to` days (S-RW-WEB-008); without a period, neither is sent.

## Acceptance

- A1 (R1) Given loaded contributors, When the select renders, Then the global option is selected, also after a contributor was chosen for a previous repository. [T-RW-WEB-019, T-RW-WEB-055]
- A2 (R2) Given three contributors, When `oct` is typed, Then only matching ones remain. [T-RW-WEB-020]
- A3 (R3) Given a chosen contributor, When Start is pressed, Then the job is posted with the login and the route becomes `/wrapped/<id>`. [T-RW-WEB-021]
- A4 (R4) Given the global option, When Start is pressed, Then the posted body has no login. [T-RW-WEB-022]
- A5 (R5) Given a `job.capacity` problem, When Start is pressed, Then its message shows and the route is unchanged. [T-RW-WEB-023]
- A6 (R6) Given a period of January 2025, When Start is pressed, Then the posted body carries `from` and `to` next to the URL; without a period it carries neither. [T-RW-WEB-210]
