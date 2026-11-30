---
code: S-RW-DEV-002
title: "Go files declare one type each, checked by tools/onetype"
type: DEV
status: implemented
summary: "backend/tools/onetype fails the Go lint when a non-test file declares two types; a type with its consts and funcs counts as one."
refs:
  - backend/tools/onetype/check.go
  - backend/tools/onetype/main.go
  - justfile
related:
  - S-RW-DEV-001
tests:
  - T-RW-GO-001
  - T-RW-GO-002
  - T-RW-GO-003
  - T-RW-GO-004
---

## Intent

The strict rule "one class/interface per file" has no Go linter. A small checker built on go/parser enforces it in `just lint-go`, so the rule is a gate and not a convention.

## Rules

- R1 When a non-test Go file declares more than one type, the checker shall report the file with the names of its types and exit 1.
- R2 When a file declares one type with its constants, methods and functions (an enum: a string type, its const block and its Parse function), the checker shall accept it.
- R3 When a file ends in `_test.go`, the checker shall ignore it.
- R4 When the checker runs on `backend/`, the system shall report no violation.

## Acceptance

- A1 (R1) Given a file declaring two struct types, When the checker runs on it, Then it exits 1 and the output names the file and both types. [T-RW-GO-001]
- A2 (R2) Given a file with `type Provider string`, its const block and `ParseProvider`, When the checker runs, Then it reports nothing. [T-RW-GO-002]
- A3 (R3) Given a test file declaring three helper types, When the checker runs, Then it reports nothing. [T-RW-GO-003]
- A4 (R4) Given the real backend tree, When the checker runs on it, Then it exits 0. [T-RW-GO-004]

## Decisions

- D1 The web twin of this checker is S-RW-DEV-004.

## Out of scope

- Web files: S-RW-DEV-004.
