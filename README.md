# Repo Wrapped

Paste a repository URL, get an animated "Wrapped" story of its highlights: the whole repository, or one contributor. GitHub first, behind a provider port so other hosts can follow. A Go REST API plus a React single-page app; a learning project for Go web development.

| Home | Contributors | Story |
| ---- | ------------ | ----- |
| ![Home page](docs/screenshots/home.png) | ![Contributor picker](docs/screenshots/contributors.png) | ![Longest streak slide](docs/screenshots/story-longest-streak.png) |

The story also shows the overview, the top contributors, the busiest day, the activity clock, pull requests and languages.

![Biggest commit slide](docs/screenshots/story-biggest-commit.png)

## Quick start

```
direnv allow     # Nix flake: Go, golangci-lint, bun, oxlint, just
just setup       # install the root and frontend dependencies
just dev         # API on :8080 and web on :5173 (proxies /api)
```

GitHub requires a token: the server reads `GITHUB_TOKEN` (`just dev` falls back to `gh auth token`), or paste one in the page. Open http://localhost:5173. Without a token on the request, the server keeps the commit history of the repository in `RW_DATA_DIR` (default `backend/data` under `just dev`), so a big repository is fetched once and later runs fetch only new commits.

## Commands

| Command | What it does |
| ------- | ------------ |
| `just setup` | first command on a fresh clone |
| `just context` | project map for agents |
| `just dev` | API and web together |
| `just verify` | the full gate: spec check, lint, typecheck, tests |
| `just lint`, `just fmt` | lint everything, format Go and web |
| `just test-go`, `just test-web`, `just test-dev` | tests of the backend, the web app, the spec tooling |
| `just spec <cmd>` | spec-driven development (`check`, `index`, `new`, `show`, `audit`...) |
| `just gen-api` | regenerate the web API types from `backend/api/openapi.yaml` |
| `just docker-build`, `just docker-run`, `just docker-up` | the image and the compose stack |

## Layout

```
backend/    Go, hexagonal: cmd/server (composition root), internal/{domain,port,app,analysis,adapter,config,constants}
frontend/   React + TypeScript: src/features/{home,wrapped}, src/shared
specs/      the specs (source of truth), INDEX.md and TESTS.md are generated
docs/       architecture, deploy, go-vs-fastapi, spec-driven
```

## Docs

- [Architecture](docs/architecture.md): layers, enforced rules, request flow, adding a provider or a highlight, the frontend.
- [Go vs FastAPI](docs/go-vs-fastapi.md): every difference, each tied to a file in this repo.
- [Spec-driven development](docs/spec-driven.md): the loop used here, with an example.
- [Deploy](docs/deploy.md): the Docker image, environment, health check, limits.
- [`specs/INDEX.md`](specs/INDEX.md): what the app guarantees.
