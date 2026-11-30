---
code: S-RW-DEV-001
title: One command validates every spec, test code and generated index
type: DEV
status: implemented
summary: just spec check fails on a missing or orphan test code, a malformed spec or a stale index; it prints ok and exits 0 otherwise.
refs:
  - .agents/skills/rw-spec/scripts/spec.ts
  - specs/spec-template.yaml
  - justfile
related: []
tests:
  - T-RW-DEV-001
  - T-RW-DEV-002
  - T-RW-DEV-003
---

## Intent

Specs are the source of truth and tests prove them. `just spec check` is the single gate that keeps both sides honest: every spec follows `specs/spec-template.yaml`, every test code a spec names exists, every test code in a title is named by a spec, and `specs/INDEX.md` and `specs/TESTS.md` are exactly what the specs generate. `just verify` runs it first.

## Rules

- R1 When every spec, test code and generated file is consistent, the system shall print `spec check: ok` and exit 0.
- R2 If an implemented spec names a test code that no test title defines, the system shall report `test-missing` and exit 1.
- R3 If a test title carries a test code that no spec names, the system shall report `test-orphan` and exit 1.

## Acceptance

- A1 (R1) Given this repository, When the check runs over its specs, test files and generated index, Then it reports no problem. [T-RW-DEV-001]
- A2 (R2) Given an implemented spec naming a well-formed code that no test defines, When the check runs, Then it reports `test-missing`. [T-RW-DEV-002]
- A3 (R3) Given a test file whose title starts with a code no spec names, When the check runs, Then it reports `test-orphan`. [T-RW-DEV-003]

## Out of scope

- The rules of the template itself: they are data in `specs/spec-template.yaml`.
