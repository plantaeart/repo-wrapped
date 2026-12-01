---
code: S-RW-DEV-005
title: "The app ships as one Docker image with a built-in health check"
type: DEV
status: implemented
summary: "A multi-stage Dockerfile builds web and Go into a small non-root image; `server healthcheck` backs the container HEALTHCHECK."
refs:
  - AGENTS.md
related:
  - S-RW-API-005
  - S-RW-API-001
  - S-RW-DOMAIN-004
tests:
  - T-RW-GO-136
  - T-RW-GO-137
  - T-RW-GO-138
  - T-RW-DEV-009
---

## Intent

"Well deployed" means: one reproducible image, no toolchain inside it, no root, a health check the orchestrator can call without curl, and configuration only through environment variables. The Dockerfile itself is checked by building and running it (smoke test); the health command is unit tested.

## Rules

- R1 When `server healthcheck` runs and `GET /api/v1/health` answers 200 on the configured address, the command shall exit 0.
- R2 If the health route does not answer 200 within the health timeout, or nothing listens, the command shall exit 1.
- R3 When the health check targets a wildcard address (`:8080`, `0.0.0.0:8080`, `[::]:8080`), the command shall call `127.0.0.1` on that port.

## Invariants

- I1 The final image stage is distroless, runs as a non-root user, runs no command and copies only the binary, the static files and an empty data directory (`/data`, the `RW_DATA_DIR` of the image, where the local history lives).

## Acceptance

- A1 (R1) Given a running test server, When the health check runs against it, Then the exit code is 0. [T-RW-GO-136]
- A2 (R2) Given a closed port and a server answering 500, When the health check runs, Then both exit 1. [T-RW-GO-137]
- A3 (R3) Given each of the three addresses, When the target URL is built, Then it is `http://127.0.0.1:8080/api/v1/health`. [T-RW-GO-138]
- A4 (I1) Given the Dockerfile, When its last stage is parsed, Then the base is distroless, a non-root USER is set, there is no RUN and the only COPY lines target `/app/server`, `/app/static` and `/data`. [T-RW-DEV-009]

## Out of scope

- Orchestrator manifests (Kubernetes, Helm); publishing the image.
