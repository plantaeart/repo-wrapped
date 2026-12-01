set shell := ["bash", "-euo", "pipefail", "-c"]
set positional-arguments

# Show all recipes
default:
    @just --list --unsorted

# Install dependencies (root tooling, and the frontend once it exists): the first command of a fresh clone
setup:
    bun install --frozen-lockfile
    if [ -d frontend ]; then cd frontend && bun install --frozen-lockfile; fi

# Project map for agents
context:
    bash .agents/skills/app-context/scripts/app-context.sh

# Deterministic gate: spec check, then Go and web lint/typecheck/tests for the parts that exist
verify:
    bash .agents/skills/rw-verify/scripts/verify.sh

# Spec-driven development (specs/): check | index | new <TYPE> "<title>" | next-test <KIND> | show <code> | impact [path...] | status <code> <status> | remove <code> --reason "..."
spec *args:
    node .agents/skills/rw-spec/scripts/spec.ts "$@"

# Spec tooling tests (vitest)
test-dev:
    bunx vitest --run

# Plan status (plans/STATUS.md): status | next | start <n> | review <n> | reopen <n> | done <n> --commit <sha> | check
plan *args:
    node .agents/skills/rw-delegation-plan/scripts/plan.ts "$@"

# Lint everything that exists
lint: lint-go lint-web

# Go lint (golangci-lint + the one-type-per-file check); no-op until backend/ exists
lint-go:
    if [ -d backend ]; then cd backend && golangci-lint run ./... && go run ./tools/onetype .; fi

# Go tests; no-op until backend/ exists
test-go:
    if [ -d backend ]; then cd backend && go test -race ./...; fi

# Run the API locally, restarted on every Go file change (GitHub token from the environment or the gh CLI)
dev-api:
    cd backend && GITHUB_TOKEN="${GITHUB_TOKEN:-$(gh auth token 2>/dev/null || true)}" watchexec --restart --watch . --exts go,mod -- go run ./cmd/server

# Build the API binary
build-api:
    cd backend && go build -trimpath -o bin/server ./cmd/server

# Web lint (oxlint, warnings fail); no-op until frontend/ exists
lint-web:
    if [ -d frontend ]; then (cd frontend && bunx oxlint --deny-warnings) && node .agents/skills/rw-architecture/scripts/onetype/web.ts; fi

# Run the web app locally (vite, proxies /api to the API)
dev-web:
    cd frontend && bun run dev

# Run API and web together
dev:
    trap 'kill 0' EXIT; just dev-api & just dev-web & wait

# Build the web app
build-web:
    cd frontend && bun run build

# Web typecheck; no-op until frontend/ exists
typecheck-web:
    if [ -d frontend ]; then cd frontend && bunx tsc --noEmit; fi

# Web tests; no-op until frontend/ exists
test-web:
    if [ -d frontend ]; then cd frontend && bunx vitest --run; fi

# Format Go and web code; no-op for the parts that do not exist
fmt:
    if [ -d backend ]; then cd backend && gofmt -w . ; fi
    if [ -d frontend ]; then cd frontend && bunx prettier --write .; fi

# Regenerate the web API types from backend/api/openapi.yaml (committed; the contract dev spec checks they are fresh)
gen-api:
    bunx openapi-typescript backend/api/openapi.yaml -o frontend/src/shared/api/schema.d.ts

# Build the Docker image
docker-build:
    docker build -t repo-wrapped:dev .

# Run the image on :8080 (GitHub token from the environment or the gh CLI)
docker-run:
    docker run --rm -p 8080:8080 -e GITHUB_TOKEN="${GITHUB_TOKEN:-$(gh auth token)}" -v rw-data:/data repo-wrapped:dev

# Start the compose stack
docker-up:
    docker compose up --build -d

# Stop the compose stack
docker-down:
    docker compose down
