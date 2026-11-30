# Repo Wrapped

Paste a repository URL, get an animated "Wrapped" story of its highlights (global, or for one contributor). Go REST API (`backend/`) + React SPA (`frontend/`). A learning project for Go web development.

Start with `just context`, then the skill it routes to (`.agents/skills`). Workflow, validation and commit rules: the user's BEHAVIOR.md (reference check, analysis, plan and STOP, implement, validate with raw output, rebuild, manual test handoff, one-line commit message).

## Stack

Go (latest, pinned by the flake and `backend/go.mod`), stdlib `net/http`, golangci-lint, gopls. React + TypeScript strict, Vite, bun, oxlint, Vitest, TanStack Query, Motion. Nix flake + direnv (`use flake`), `just` for every command.

## Layout

- `backend/` hexagonal: `cmd/server` (composition root), `internal/{domain,port,app,analysis,adapter/{github,memory,httpapi},constants}`. `domain` imports nothing; `adapter/*` never import each other.
- `frontend/src/` feature-based: `features/{home,wrapped,contributors}/{components,hooks,api}`, `shared/{enums,constants,i18n,ui,ui/base}`.
- `specs/` the specs (spec-driven): `spec-template.yaml` (rules), `<type>/S-RW-<TYPE>-NNN.md`, `INDEX.md` and `TESTS.md` are generated (`just spec index`). The tooling lives with its skill: `.agents/skills/rw-spec/scripts/` (`just spec`), `.agents/skills/rw-delegation-plan/scripts/` (`just plan`, `plans/STATUS.md`).
- `docs/` architecture, deploy, go-vs-fastapi, spec-driven; `README.md` is the entry point. A change to a layer, a command or a convention updates them.
- `plans/` step plans, local and gitignored. One plan per step, each step one standalone commit. No e2e tests.

## Code rules (strict)

- **One class / interface / struct / type per file.** Go: one exported type per file, named after it. TS: one component, class, interface or type per file.
- **No magic numbers, no raw strings.** Domain values are enums: Go `type X string` + `const` block + `Parse`; TS `export const X = {...} as const; export type X = (typeof X)[keyof typeof X]`. Never TS `enum`/`namespace`. Limits, timeouts, paths, header names are named constants.
- **No raw UI text**: every visible string is a key in the messages file.
- **No `any`** in TS; parse external data. Go: no `interface{}`/`any` in domain code; return errors, wrap with `%w`, pass `context.Context` first.
- Spec first (SDD): a behavior change starts with its spec (`rw-spec`); **STOP until the user accepts it**; tests carry `T-RW-<GO|WEB|DEV>-NNN` codes; then code. Tests first (TDD).
- Version agnostic: specs, docs and comments never name a library version.
- Never commit unasked: finish with a hand-over (changes, verification, risks, the one-line commit message); the commit itself goes through `rw-commit` on the user's request.

## Commands

`just setup` (first, on a fresh clone), `just context`, `just spec <cmd>`, `just dev` (API + web), `just verify`, `just lint`, `just fmt`, `just test-go`, `just test-web`.
