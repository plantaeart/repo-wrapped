---
code: S-RW-DEV-003
title: "Go packages respect the hexagonal import rules"
type: DEV
status: implemented
summary: "A Go test reads the imports of every package and fails when a layer imports one it must not depend on."
refs:
  - backend/internal/architecture/architecture_test.go
  - backend/.golangci.yml
related:
  - S-RW-DEV-002
tests:
  - T-RW-GO-005
  - T-RW-GO-006
  - T-RW-GO-007
  - T-RW-GO-008
  - T-RW-GO-009
---

## Intent

The hexagonal layering only holds if the imports are checked. `golangci-lint` (depguard) checks them in the lint; a plain Go test over `go/parser` imports makes the same rule readable and runnable on its own.

## Rules

- R1 When a package under `internal/domain` imports a package of this module, the architecture test shall fail naming the file and the import.
- R2 When a package under `internal/port` imports a package of this module other than `internal/domain`, the test shall fail.
- R3 When a package under `internal/app` or `internal/analysis` imports `internal/adapter/...`, `internal/config` or `cmd`, the test shall fail.
- R4 When an adapter package imports another adapter package, the test shall fail.

## Invariants

- I1 Only `cmd/server` imports adapters: no package under `internal` other than adapters themselves does.

## Acceptance

- A1 (R1) Given the real tree, When the test lists the imports of `internal/domain`, Then none is a package of this module. [T-RW-GO-005]
- A2 (R2) Given the real tree, When the test lists the imports of `internal/port`, Then only `internal/domain` appears. [T-RW-GO-006]
- A3 (R3) Given the real tree, When the test lists their imports, Then they only use `domain`, `port` and `constants`, and `app` may also use `analysis`. [T-RW-GO-007]
- A4 (R4) Given the real tree, When the test lists the imports of each adapter, Then none names a sibling adapter. [T-RW-GO-008]
- A5 (I1) Given the real tree, When the test lists who imports `internal/adapter/...`, Then only `cmd/server` does. [T-RW-GO-009]
