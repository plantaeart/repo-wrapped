---
code: S-RW-API-001
title: "The server answers health, shapes errors and shuts down cleanly"
type: API
status: implemented
summary: "GET /api/v1/health, problem+json errors with a stable code, a request id on every response, graceful shutdown, config validated at start."
refs:
  - backend/cmd/server/main.go
  - backend/internal/config/load.go
  - backend/internal/adapter/httpapi/router.go
  - backend/internal/adapter/httpapi/health_handler.go
  - backend/internal/adapter/httpapi/recover_middleware.go
  - backend/internal/adapter/httpapi/request_id_middleware.go
  - backend/internal/adapter/httpapi/log_middleware.go
  - backend/internal/adapter/httpapi/server.go
related: []
tests:
  - T-RW-GO-010
  - T-RW-GO-011
  - T-RW-GO-012
  - T-RW-GO-013
  - T-RW-GO-014
  - T-RW-GO-015
  - T-RW-GO-016
  - T-RW-GO-017
  - T-RW-GO-316
  - T-RW-GO-317
---

## Intent

The smallest complete HTTP server: one real route, the error shape every later route reuses (RFC 9457 problem+json with a stable `code`), request tracing, panic safety and a clean stop. It is the base the other API specs stand on.

## Rules

- R1 When a client calls `GET /api/v1/health`, the system shall answer 200 with `{"status":"ok"}` as `application/json`.
- R2 If the path matches no route, the system shall answer 404 `application/problem+json` with code `route.notFound`.
- R3 If the path exists but not for the method, the system shall answer 405 problem+json with code `route.methodNotAllowed` and an `Allow` header.
- R4 If a handler panics, the system shall answer 500 problem+json with code `server.internal` and no stack trace, and keep serving.
- R5 When a response is written, the system shall set `X-Request-Id`: the client value when it is a valid id (letters, digits, dashes, at most 64), else a new one.
- R6 When the process receives SIGINT or SIGTERM, the system shall stop accepting connections, let in-flight requests finish for at most the shutdown timeout, then exit 0.
- R7 If an environment variable has an invalid value (address, log level), the system shall refuse to start and name the variable.
- R8 When `RW_DATA_DIR` is unset, the system shall use the directory `data` for its local files, created on first use if missing; if it names an existing file, the system shall refuse to start and name the variable.

## Invariants

- I1 The system never logs request bodies or the `Authorization` and provider token headers.

## Acceptance

- A1 (R1) Given a running handler, When `GET /api/v1/health` is called, Then the status is 200 and the body is `{"status":"ok"}`. [T-RW-GO-010]
- A2 (R2) Given the server, When `GET /nope` is called, Then the status is 404 and the problem code is `route.notFound`. [T-RW-GO-011]
- A3 (R3) Given the server, When `POST /api/v1/health` is called, Then the status is 405, `Allow` is `GET, HEAD` and the code is `route.methodNotAllowed`. [T-RW-GO-012]
- A4 (R4) Given a route that panics, When it is called twice, Then both answers are 500 `server.internal` without the panic text, and the health route still answers 200. [T-RW-GO-013]
- A5 (R5) Given a request with a valid id and one with an invalid id, When both are answered, Then the first echoes its id and the second gets a new one. [T-RW-GO-014]
- A6 (R6) Given a server with a slow request in flight, When the context is cancelled, Then the request completes, new connections are refused and Run returns nil. [T-RW-GO-015]
- A7 (R7) Given `RW_LOG_LEVEL=loud`, When the configuration loads, Then it fails with an error naming `RW_LOG_LEVEL`. [T-RW-GO-016]
- A8 (I1) Given a request carrying both headers and a body, When it is logged, Then the log output contains neither value. [T-RW-GO-017]
- A9 (R8) Given `RW_DATA_DIR` unset and then set to a missing directory, When the configuration loads, Then the first uses the default `data` and the second is accepted; set to a path that is a file, it fails with an error naming `RW_DATA_DIR`. [T-RW-GO-316, T-RW-GO-317]

## Out of scope

- Authentication of API callers: the API is open, a provider token is a separate concern (S-RW-PROVIDER-007).
