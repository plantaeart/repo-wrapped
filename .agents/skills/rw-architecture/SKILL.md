---
name: rw-architecture
description: Use when adding or moving code in backend/ (Go hexagonal) or frontend/ (React feature-based): where a thing lives, the dependency rules, naming, enums and constants, the Go vs FastAPI contrasts.
---

# Architecture

## Backend (Go, hexagonal)

```
backend/cmd/server/main.go     composition root: the ONLY place that builds adapters and injects them
backend/internal/domain/       entities + enums, imports nothing from the project
backend/internal/port/         interfaces the app needs (RepoProvider, JobStore, ...), defined where they are consumed
backend/internal/app/          use cases (one file per use case), depend on domain + port only
backend/internal/analysis/     Highlight strategies, one per file, + registry
backend/internal/adapter/      github/ (RepoProvider), memory/ (JobStore), httpapi/ (handlers, SSE, DTOs, error mapping)
backend/internal/constants/    limits, timeouts, paths, header names
```

Dependency rule (enforced by `depguard` once the linter config exists): `domain` -> nothing; `port` -> `domain`; `app`, `analysis` -> `domain`, `port`; `adapter/*` -> `domain`, `port`, `constants`, never another adapter; only `cmd` imports adapters.

- Constructors take dependencies as interfaces and return structs (`NewX(dep Port) *X`). No globals, no `init()`, no DI framework.
- Errors are values: domain sentinel/typed errors, wrapped with `%w`; `httpapi` maps them to status codes in one place.
- `context.Context` is the first parameter of anything that does I/O or can be cancelled.
- Domain constants: the domain keeps its own limits next to the type; `constants/` serves adapters and app. `domain.ErrorCode` is the one enum of wire error codes.
- Go has no enums: `type Provider string`, a `const` block, a `Parse...` returning an error for unknown input.

## Frontend (React + TS, feature-based)

```
frontend/src/features/<feature>/{components,hooks,api}   a feature owns its UI, logic and API calls
frontend/src/features/wrapped/slides/                    one slide = one component, registered by an enum key
frontend/src/shared/{enums,constants,i18n,ui}            cross-feature code; features never import each other's internals
```

- Container/presentational: containers (hooks, data) render presentational components (props only).
- Server state = TanStack Query; local state = component state; no global store until needed.
- Screens use the `Base*` kit (`shared/ui/base/`), never a raw `button`, `input` or `dialog`; the kit takes its texts as props.
- One component / hook / type per file; a component file is PascalCase (`HomePage.tsx`), any other file camelCase after its single export (`apiClient.ts`); no `index.ts` barrels. Checked by `just lint-web` (S-RW-DEV-004).

## Go vs FastAPI (summary; the full page lands with the docs step)

Validation + OpenAPI: automatic from Pydantic vs explicit decode/validate + a hand-written contract. DI: `Depends()` vs constructors in `main`. Concurrency: event loop vs goroutines + `context`. Errors: exceptions vs returned values. Deploy: interpreter vs one static binary.

## Scripts (where checks live)

A script that serves a skill lives in that skill's `scripts/` folder, with its tests (`*.dev.spec.ts`, kind DEV): this skill owns the structure checks (`scripts/onetype/` for the web one-type-per-file check, `scripts/contract/` for the generated API types, `scripts/docker/` for the Dockerfile rules). The Go one-type checker is the exception: it is Go code, so it is a tool of the Go module (`backend/tools/onetype`).
