---
code: S-RW-API-005
title: "The server serves the built frontend with a single-page fallback"
type: API
status: implemented
summary: "With RW_STATIC_DIR set, the server serves the built SPA: assets cached long, index.html never, unknown non-API paths get index.html."
refs:
  - AGENTS.md
related:
  - S-RW-API-001
tests:
  - T-RW-GO-130
  - T-RW-GO-131
  - T-RW-GO-132
  - T-RW-GO-133
  - T-RW-GO-134
  - T-RW-GO-135
---

## Intent

In production one process serves both the API and the built React app, so the Docker image holds one binary and one folder of static files. In development Vite serves the app and proxies `/api`.

## Rules

- R1 When `RW_STATIC_DIR` is set and the path is an existing file, the system shall serve it with its content type.
- R2 When the file is under `assets/`, the system shall answer `Cache-Control: public, max-age=31536000, immutable`; for any other file it shall answer `no-cache`.
- R3 When the path matches no file and does not start with `/api/`, the system shall serve `index.html` with status 200.
- R4 If the path starts with `/api/` and matches no route, the system shall keep answering 404 problem+json `route.notFound`.
- R5 When `RW_STATIC_DIR` is empty, the system shall not serve static files.

## Invariants

- I1 A request path can never reach a file outside the static directory.

## Acceptance

- A1 (R1) Given a temporary directory with `index.html` and `assets/app.js`, When `/assets/app.js` is requested, Then the file is served as JavaScript. [T-RW-GO-130]
- A2 (R2) Given both kinds of file, When requested, Then the headers match. [T-RW-GO-131]
- A3 (R3) Given `/wrapped/abc`, When requested, Then `index.html` is returned with 200. [T-RW-GO-132]
- A4 (R4) Given static files enabled, When `/api/v1/nope` is requested, Then the answer is the 404 problem, not `index.html`. [T-RW-GO-133]
- A5 (R5) Given no static directory, When `/` is requested, Then the answer is 404 problem+json. [T-RW-GO-134]
- A6 (I1) Given `/../../etc/passwd` and an encoded variant, When requested, Then neither returns a file outside the directory. [T-RW-GO-135]

## Out of scope

- Compression and ETag tuning.
