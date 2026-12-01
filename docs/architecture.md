# Architecture

Go REST API (`backend/`) plus a React SPA (`frontend/`). The backend is hexagonal: the business rules sit in the middle, everything that talks to the outside world (GitHub, memory, SQLite, HTTP) is an adapter plugged in from one place.

## Backend layers

```mermaid
flowchart LR
    main["cmd/server/main.go<br/>composition root"]
    subgraph adapters["internal/adapter"]
        httpapi
        github
        memory
        sqlite
        clock
        idgen
    end
    app["internal/app<br/>use cases"]
    analysis["internal/analysis<br/>highlight strategies"]
    port["internal/port<br/>interfaces"]
    domain["internal/domain<br/>entities, enums, errors"]
    main --> adapters
    main --> app
    httpapi --> app
    httpapi --> port
    github --> port
    memory --> port
    sqlite --> port
    app --> analysis
    app --> port
    analysis --> port
    port --> domain
    analysis --> domain
    app --> domain
```

| Layer | Folder | May import |
| ----- | ------ | ---------- |
| domain | `backend/internal/domain/` | the standard library only |
| port | `backend/internal/port/` | `domain` |
| use cases | `backend/internal/app/`, `backend/internal/analysis/` | `domain`, `port`, `constants`, `analysis` |
| adapters | `backend/internal/adapter/<name>/` | `domain`, `port`, `constants`, `app` for `httpapi`; never another adapter |
| composition root | `backend/cmd/server/` | everything; the only place that builds adapters and injects them |

An interface lives where it is consumed (`port`), the adapter implements it, `main.go` connects the two. Nothing is global, nothing runs in `init()`, there is no DI framework.

### How the rules are enforced

| Rule | Enforced by |
| ---- | ----------- |
| the layer table above | `depguard` in `backend/.golangci.yml` (`just lint-go`) and the import walk in `backend/internal/architecture/architecture_test.go` (`just test-go`) |
| one exported type per file, file named after it | `backend/tools/onetype` (Go), `.agents/skills/rw-architecture/scripts/onetype/web.ts` (TypeScript), both run by `just lint` |
| no magic numbers, no raw strings, no globals, no `fmt.Print` | `mnd`, `goconst`, `gochecknoglobals`, `forbidigo` in `backend/.golangci.yml` |
| the OpenAPI file equals the router and the Go error codes | `backend/internal/adapter/httpapi/openapi_test.go` |
| the web types are fresh from the OpenAPI file | `.agents/skills/rw-architecture/scripts/contract/schemaFresh.dev.spec.ts` (`just gen-api` regenerates) |
| every spec is valid and every referenced file exists | `just spec check` |

`just verify` runs all of them.

## Request flow

The wrapped job: start, work in the background, follow over SSE.

```mermaid
sequenceDiagram
    participant B as Browser
    participant H as httpapi
    participant S as StartWrapped
    participant R as JobRunner
    participant P as RepoProvider
    participant J as JobStore
    B->>H: POST /api/v1/wrapped {url, login?} + X-Provider-Token
    H->>S: Execute(request, credentials)
    S->>R: launch(job)
    R-->>H: job id
    H-->>B: 202 + Location
    B->>H: GET /api/v1/wrapped/{id}/events
    H->>J: Subscribe(afterSeq = Last-Event-ID)
    J-->>B: replay the events already published
    R->>P: repository, commits, pull requests, languages
    R->>J: Append(progress)
    J-->>B: event: progress
    R->>J: Finish(result)
    J-->>B: event: result, then the stream ends
```

### Commit history store

A big repository is read from the provider once. `port.HistoryStore` keeps the commit history of public repositories between runs; its adapter `adapter/sqlite` is one SQLite file (`history.db` in `RW_DATA_DIR`, pure Go driver, WAL mode). The runner's commit step (`app/commit_source.go`) decides where commits come from:

- A request with its own token never reads or writes the store: its commits come straight from the provider, so private data never leaves the request.
- Without a token, jobs on one repository take a per-repository lock (a waiting job stops waiting when cancelled), so the second reads what the first synced.
  - The store records its coverage (`StoredHistory.CoveredFrom`): the oldest instant whose commits are all stored, zero when it reaches the repository's first commit.
  - Nothing stored: the commits from the period start (the whole history without one) up to now are fetched, capped, and saved with that coverage. A period request never fetches the whole history.
  - Something stored: only the commits since the newest stored one are fetched and appended. If the provider no longer returns that commit, the history was rewritten (force-push): the copy is dropped and fetched again as above.
  - The request needs older commits than the coverage (no period start, or a start before it): only the range between the request start and the coverage is fetched and added, up to the commit cap in total, and the coverage moves back. With no room left, the store answers as it is.
  - The result is partial when the request start (or the beginning of history) is before the coverage after syncing; a period inside the coverage is complete.
  - When the commit stage reads the provider twice (catch-up, then older range), the runner sums the two reads so the job's progress count never decreases.
  - A failed or cancelled fetch saves nothing.

The analysis then narrows the stored commits to the period. Pull requests and languages are always read from the provider.

### Reading a long history from GitHub

`adapter/github` counts the commits of the period with node-less GraphQL queries and bisects the period into windows of a few pages (`planCommitWindows`), newest first. Counting and fetching run through the same worker queue (`fanOut`): idle workers pull the next window, so a slow one never holds the others back, and the first fatal error (401, 404, cancelled context) cancels the rest and returns only when every worker has stopped. The caps (`constants.MaxCommits`, `MaxPullRequests`) are ours, not GitHub's; a hard limit is the GraphQL budget of 5000 points an hour per token.

- **Adaptive concurrency** (`pacer`): the windows running at once start at a fixed number, grow by one after each run of successful requests up to a maximum (well under GitHub's concurrent-request limit) and halve on a transient failure or a rate limit, a burst counting once.
- **Pause gate**: a `Retry-After` (capped) makes every request of the provider wait, not only the one that failed. The sender still retries each request a few times.
- **Budget** (`rateBudget`): the count and commit queries read `rateLimit { remaining }`. The commits read are at most what the points left buy after a reserve; a shorter read, or a new window refused because the points fell below the reserve, gives a partial (truncated) history of the newest commits, never an error.

The token travels only on the POST (and on `GET /repos/contributors`); the job never stores it. The contract of
every route is `backend/api/openapi.yaml`, kept equal to the router by a Go test.

## Adding a provider

1. Create `backend/internal/adapter/<name>/` (it imports `domain`, `port` and `constants` only, never another adapter).
2. Write its URL parser (`ParseURL`: claim only your hosts, return `domain.ErrInvalidURL` for a claimed but malformed URL).
3. Write the provider implementing `port.RepoProvider`, translating every failure to a domain error (never put a token in an error), and add the value to `domain.Provider`.
4. Test it against recorded answers served by an `httptest` server.
5. Add one line in `cmd/server/main.go`: the provider in `app.NewProviderRegistry(...)`.

## Adding a highlight

A highlight is one slide of the story. Backend:

1. `backend/internal/domain/<name>_highlight.go`: the payload struct (camelCase JSON tags), plus a constant and a `HighlightKindValues` entry in `domain/highlight_kind.go` (declaration order is the story order).
2. `backend/internal/analysis/<name>.go`: a `HighlightStrategy` (`Kind`, `Compute`; `domain.ErrNotEnoughData` when there is nothing to say), with its test.
3. One line in `analysis/default_registry.go`.
4. `backend/api/openapi.yaml`: the payload schema and the `kind` enum value; then `just gen-api`.

Frontend:

5. `frontend/src/shared/enums/highlightKind.ts`: the key (a value outside the generated `kind` union fails the typecheck).
6. `frontend/src/features/wrapped/slides/<Name>Slide.tsx`: the text, built from the slide parts (`slides/parts/`: `HeroNumber`, `StatChip`, `DateBadge`, `RangeChip`, `ContributorBadge`), props `{ data, context, recap }`, and its test.
7. `frontend/src/features/wrapped/scenes/<Name>Scene.ts` plus a pure, tested builder for its geometry (`scenes/build<Thing>.ts`): the picture drawn behind the text.
8. `slides/definitions/<name>Definition.ts`: ONE `SlideDefinition` holding the transition, the scene factory, the text and the recap entry; list it in `slides/slideDefinitions.ts` (an exhaustive record over `HighlightKind`, so a missing line fails the typecheck). Add the `SlideKind` value (`slideKind.ts`) and its gradient variables (`--slide-<kind>-from/-to` in `shared/ui/theme/colors.css`).
9. The texts in `shared/i18n/messages.ts`.

An unknown `kind` sent by a newer server is skipped by the story, never an error.

## Frontend

```
frontend/src/features/<feature>/{components,hooks}   home, wrapped (story player + slides)
frontend/src/shared/{api,constants,enums,format,i18n,ui}   cross-feature code
```

- Containers (pages, hooks) own data and state; presentational components take props only.
- Screens never use a raw `button`, `input`, `dialog` or dropdown: they compose the `Base*` kit in `shared/ui/base/` (`BaseButton`, `BaseInput`, `BaseChip`, `BaseSelect`, `BaseModal`, `BasePanel`), hand-written on native elements, styled by `shared/ui/theme/colors.css`, `theme/typography.css` and the layout/motion tokens in `shared/ui/tokens.css`. The kit takes every text as a prop.
- The home page is a vertically centered column (hero, then the search bar) over the animated `GitGraphBackground` (a pure seeded graph from `buildGitGraph`, animated with Motion, still on reduced motion) and one floating `RepoSearchBar`: URL, `ContributorSelect`, token modal, Wrap it.
- The wrapped page shows a running or failed job as a `BasePanel` (`role="status"` / `role="alert"`) over the same background; the story player's controls are icon `BaseButton`s.
- Server state is TanStack Query; the job stream is `features/wrapped/hooks/useJobStream.ts` over `EventSource`; local state stays in components. No global store.
- Every boundary is parsed: zod schemas in `shared/api/` for the envelopes (problem, job, event, contributors, the Wrapped header); highlight payloads are typed by `schema.d.ts`, generated from the OpenAPI file.
- Domain values are `as const` objects plus a derived type (`shared/enums/`), never a TS `enum`. Limits and paths are named constants (`shared/constants/`).
- No raw UI text: every visible string is a key of `shared/i18n/messages.ts`, typed by `messageKey.ts`.
- One component, hook or type per file, PascalCase for components, camelCase after the single export otherwise, no barrel files (checked by `just lint-web`).
- Features never import each other's internals.
