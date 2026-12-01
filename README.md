# Repo Wrapped

[![CI](https://github.com/plantaeart/repo-wrapped/actions/workflows/ci.yml/badge.svg)](https://github.com/plantaeart/repo-wrapped/actions/workflows/ci.yml)
![Go](https://img.shields.io/badge/backend-Go-00ADD8)
![React](https://img.shields.io/badge/frontend-React%20%2B%20TypeScript-61DAFB)
![Nix](https://img.shields.io/badge/dev%20shell-Nix%20flake-5277C3)

> Paste a repository URL, get an animated "Wrapped" story of its highlights: the whole repository, or one contributor.

A Go REST API plus a React single-page app. GitHub first, behind a provider port so other hosts can follow. A learning project for Go web development, built spec-first.

![Story of a repository](docs/screenshots/story.gif)

**Contents:** [Quick start](#quick-start) · [Screenshots](#screenshots) · [What the story shows](#what-the-story-shows) · [Commands](#commands) · [Layout](#layout) · [Docs](#docs)

## Quick start

```
direnv allow     # Nix flake: Go, golangci-lint, bun, oxlint, just
just setup       # install the root and frontend dependencies
just dev         # API on :8080 and web on :5173 (proxies /api)
```

Open http://localhost:5173, paste a repository URL, press **Load**, then **Wrap it**.

GitHub requires a token: the server reads `GITHUB_TOKEN` (`just dev` falls back to `gh auth token`), or paste one in the page (kept in `sessionStorage`, sent per request). Without a token on the request, the server keeps the commit history in `RW_DATA_DIR` (default `backend/data` under `just dev`), so a big repository is fetched once and later runs fetch only new commits.

Prefer a container: `just docker-up` (see [Deploy](docs/deploy.md)).

## Screenshots

Pick a repository, a period and, optionally, one contributor:

| Home | Contributors |
| ---- | ------------ |
| ![Home page](docs/screenshots/home.png) | ![Contributor picker](docs/screenshots/contributors.png) |

## What the story shows

| Slide | Highlights |
| ----- | ---------- |
| Intro and overview | commits, lines added and removed, contributors |
| Top contributors | who did the most |
| Busiest day, longest streak, activity clock | when the work happened, peak hour |
| Biggest commit | the largest change, by lines |
| Pull requests | opened, merged, median time to merge |
| Languages | share per language |
| Recap | every highlight on one card |

| Commits | Top contributors | Busiest day |
| ------- | ---------------- | ----------- |
| ![Commits](docs/screenshots/commits.png) | ![Top contributors](docs/screenshots/top-contributors.png) | ![Busiest day](docs/screenshots/busiest-day.png) |

| Longest streak | Activity clock | Biggest commit |
| -------------- | -------------- | -------------- |
| ![Longest streak](docs/screenshots/longest-streak.png) | ![Activity clock](docs/screenshots/activity-clock.png) | ![Biggest commit](docs/screenshots/biggest-commit.png) |

| Pull requests | Languages | Recap |
| ------------- | --------- | ----- |
| ![Pull requests](docs/screenshots/pull-requests.png) | ![Languages](docs/screenshots/languages.png) | ![Recap](docs/screenshots/recap.png) |

## Commands

Everything goes through `just`.

| Command | What it does |
| ------- | ------------ |
| `just setup` | first command on a fresh clone |
| `just context` | project map for agents |
| `just dev` | API and web together |
| `just verify` | the full gate: spec check, lint, typecheck, tests (what CI runs) |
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
