---
code: S-RW-DOMAIN-002
title: "Domain enums parse strictly and list their values"
type: DOMAIN
status: implemented
summary: "Provider (and the enums added later) is a string type with a const block, a Parse that refuses unknown text and a Values list."
refs:
  - AGENTS.md
related:
  - S-RW-DOMAIN-001
tests:
  - T-RW-GO-021
  - T-RW-GO-022
  - T-RW-GO-023
  - T-RW-GO-024
---

## Intent

Go has no enum type. The project convention is `type X string`, a `const` block, `ParseX` and `XValues`, so a raw string never stands for a domain value. Provider is the first; later phases add HighlightKind, JobStatus, JobStage and JobEventType the same way, each with its own test.

## Rules

- R1 When text equals a Provider value exactly, `ParseProvider` shall return it.
- R2 If text is not a Provider value (other case, blank, unknown), `ParseProvider` shall return `ErrUnknownProvider`.
- R3 When a Provider is decoded from JSON, the system shall apply the same rule as `ParseProvider`.
- R4 When `ProviderValues()` is called, the system shall return every declared Provider, in declaration order.

## Acceptance

- A1 (R1) Given `github`, When it is parsed, Then the result is `ProviderGitHub`. [T-RW-GO-021]
- A2 (R2) Given `GitHub`, an empty string and `gitlab`, When each is parsed, Then each fails with `ErrUnknownProvider`. [T-RW-GO-022]
- A3 (R3) Given the JSON `"gitlab"`, When it is decoded into a Provider, Then decoding fails; given `"github"` it succeeds. [T-RW-GO-023]
- A4 (R4) Given the declared providers, When `ProviderValues()` is called, Then it lists exactly them in order. [T-RW-GO-024]

## Decisions

- D1 `HighlightKind`, `JobStatus`, `JobStage`, `JobEventType` and `ErrorCode` follow the same pattern; the tagged tests live in S-RW-ANALYSIS-001 and S-RW-JOB-002. Why: one enum convention, tested where the enum is used.
