---
code: S-RW-API-004
title: "The OpenAPI contract matches the routes and carries every error code"
type: API
status: implemented
summary: "backend/api/openapi.yaml lists exactly the registered routes; a Go test fails on a missing, extra or undocumented-code route."
refs:
  - backend/api/openapi.yaml
  - backend/internal/adapter/httpapi/routes.go
  - backend/internal/domain/error_code.go
related:
  - S-RW-API-001
  - S-RW-API-002
  - S-RW-API-003
tests:
  - T-RW-GO-123
  - T-RW-GO-124
  - T-RW-GO-125
---

## Intent

Go does not generate the contract from the types (FastAPI does). The contract is a hand-written file, and a test keeps it honest. The frontend types are generated from it.

## Rules

- R1 When a route is registered in the router and absent from `openapi.yaml`, the contract test shall fail naming it.
- R2 When `openapi.yaml` lists an operation no route serves, the contract test shall fail naming it.
- R3 When an error code constant exists in the Go code, the contract shall list it in the `ErrorCode` enum.

## Acceptance

- A1 (R1) Given the real router and contract, When the test compares them, Then both route sets are equal. [T-RW-GO-123]
- A2 (R2) Given a contract with an extra path, When compared with the router, Then the test reports it. [T-RW-GO-124]
- A3 (R3) Given the exported problem codes, When compared with the contract enum, Then they are equal. [T-RW-GO-125]

## Out of scope

- Generating the contract from Go types.
