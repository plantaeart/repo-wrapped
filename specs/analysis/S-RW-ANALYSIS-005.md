---
code: S-RW-ANALYSIS-005
title: "Languages highlight and the user filter"
type: ANALYSIS
status: implemented
summary: "Languages is repository-wide and left out for a user; an unknown user is refused with ErrContributorNotFound."
refs:
  - AGENTS.md
  - backend/internal/analysis
related:
  - S-RW-ANALYSIS-002
  - S-RW-ANALYSIS-003
  - S-RW-ANALYSIS-004
tests:
  - T-RW-GO-082
  - T-RW-GO-083
  - T-RW-GO-084
  - T-RW-GO-085
---

## Intent

How the optional user filter behaves across the whole analysis, plus the one highlight that cannot be filtered: languages are a property of the repository, not of a person.

## Rules

- R1 When Languages runs without a user, it shall return the top 5 languages with their percentage, and group the rest as one `other` share.
- R2 When a user is selected, the Languages highlight shall be left out.
- R3 If the selected user has no commit and no pull request in the data, the analysis shall return `ErrContributorNotFound`.
- R4 When the filter login is matched, the system shall compare it case-insensitively against the contributor login.

## Acceptance

- A1 (R1) Given 8 languages, When it runs, Then 5 are listed and the rest sum into `other`. [T-RW-GO-082]
- A2 (R2) Given a user filter, When the registry runs, Then no Languages highlight is present. [T-RW-GO-083]
- A3 (R3) Given a login absent from the history, When the registry runs, Then it fails with `ErrContributorNotFound`. [T-RW-GO-084]
- A4 (R4) Given the filter `OCTO` and commits by `octo`, When the registry runs, Then they are the user's. [T-RW-GO-085]
