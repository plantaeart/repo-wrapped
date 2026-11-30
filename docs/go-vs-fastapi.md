# Go vs FastAPI

Repo Wrapped is a Go API; this page is for someone who knows FastAPI. Each section: how FastAPI does it, what this repo does, why they differ, where to read it.

## Routing and handlers

**FastAPI.** Decorators register a function on an `APIRouter`; parameters are declared in the signature and filled by the framework.

**Go here.** `net/http`'s `ServeMux` with method-and-path patterns (`"GET /api/v1/wrapped/{id}"`). A handler is `http.Handler`: `func(w http.ResponseWriter, r *http.Request)`. Path values come from `r.PathValue`. Routes are plain data (`Route{Method, Pattern, Handler}`) listed in one function and registered in a loop. Each handler is a constructor that closes over its dependencies, such as `JobEventsHandler(store, problems, heartbeat)`.

**Why.** The standard library is enough since Go 1.22 (methods and wildcards in patterns), so there is no router dependency. Nothing is filled in for you: a handler reads, validates and writes by hand. The catch-all pattern (it serves the static web app) hides the mux's own 405, so the router probes the mux per method to build the `Allow` header and the problem body.

**Files.** `backend/internal/adapter/httpapi/routes.go`, `router.go`, `route.go`, `health_handler.go`.

## Request decoding and validation

**FastAPI.** A Pydantic model in the signature: the body is parsed, coerced and validated, and a failure is an automatic 422.

**Go here.** Three explicit steps. `decodeJSON` reads at most `MaxBodyBytes`, decodes with `DisallowUnknownFields`, and refuses a second JSON value. The DTO (`StartWrappedRequestDTO`) is only a bag of fields. Validation is domain code that returns a typed error (`WrappedRequest.Validate`, `domain.NewRepoRef`). The handler never returns a status itself: it hands the error to the problem mapper.

**Why.** `encoding/json` has no validation and silently ignores unknown fields, so strictness is opt-in and written down. Keeping the rules in the domain means they hold for every caller, not only HTTP. A Go struct tag cannot express "login is letters, digits and dashes, at most 39 characters".

**Files.** `backend/internal/adapter/httpapi/decode_json.go`, `start_wrapped_request_dto.go`, `start_wrapped_handler.go`, `backend/internal/domain/wrapped_request.go`, `repo_ref.go`.

## Response models and OpenAPI

**FastAPI.** `response_model` and the type hints generate the OpenAPI document at runtime (`/docs`, `/openapi.json`).

**Go here.** The contract is a hand-written file, `backend/api/openapi.yaml`. A Go test compares it with the registered routes and with the `domain.ErrorCode` list, so it cannot drift silently. The web types are generated from it (`just gen-api`, checked fresh by a dev spec). Responses are small DTO structs for the envelopes; highlight payloads are the domain structs serialised directly.

**Why.** Go has no runtime reflection over signatures and the standard library generates nothing. A contract written first is also the single source for the TypeScript types. The cost is the test that guards the equality.

**Files.** `backend/api/openapi.yaml`, `backend/internal/adapter/httpapi/openapi_test.go`, `job_dto.go`, `write_json.go`, `frontend/src/shared/api/schema.d.ts`.

## Dependency injection

**FastAPI.** `Depends(get_service)` resolves a graph per request, and tests use `dependency_overrides`.

**Go here.** Constructor injection, wired once in `main`. Constructors take interfaces (`port.JobStore`, `port.RepoProvider`) and return structs. `cmd/server/main.go` is the only file that knows which adapter is behind which port. Tests pass fakes from `internal/testdoubles` straight to the constructor. `getenv` and the clock are injected the same way.

**Why.** An interface is satisfied implicitly, so a port is declared where it is consumed and no registry or container is needed. A dependency that is missing fails at compile time, not on the first request.

**Files.** `backend/cmd/server/main.go`, `backend/internal/port/job_store.go`, `repo_provider.go`, `backend/internal/testdoubles/fake_provider.go`, `backend/internal/adapter/httpapi/deps.go`.

## Concurrency model

**FastAPI.** One event loop; `async def` handlers must not block, CPU or sync work goes to a thread pool; background work uses `BackgroundTasks` or a queue such as Celery.

**Go here.** Every request already runs in its own goroutine, and blocking is fine. A job is started with `go r.run(...)` by the `JobRunner`. Capacity is a buffered channel used as a semaphore (`slots`), a `sync.WaitGroup` counts running jobs, a mutex guards the map of cancel functions. Job contexts derive from the runner's context, never from the request, so the job outlives the `POST`. `Shutdown` cancels the runner context and waits for the group, bounded by a timeout. `context.Context` is the first parameter of anything that does I/O, and it is how cancellation reaches the GitHub client.

**Why.** Go's scheduler multiplexes goroutines onto threads, so there is no colored `async`/`await` split. The price is that shared memory is yours to protect: the in-memory store uses a mutex, and `go test -race` checks it.

**Files.** `backend/internal/app/job_runner.go`, `cancel_job.go`, `backend/internal/adapter/memory/job_store.go`.

## Streaming SSE

**FastAPI.** `StreamingResponse` over an async generator, or `sse-starlette`'s `EventSourceResponse`.

**Go here.** The handler writes frames to the `ResponseWriter` and flushes after each one. `http.ResponseController` flushes and sets a write deadline per write, so the server's `WriteTimeout` does not cut a long stream while a client that stopped reading still cannot block it for ever. A ticker sends a heartbeat comment while the job is quiet. `Last-Event-ID` resumes: the store replays the events after that sequence number, then streams the live ones. A slow subscriber is dropped instead of blocking the publisher. The stream ends when the channel closes or the request context is cancelled.

**Why.** There is no SSE type in the standard library, only the wire format (`id:`, `event:`, `data:`). The middleware wrapper has to forward `Unwrap`, otherwise the controller cannot reach the real writer (see Middleware).

**Files.** `backend/internal/adapter/httpapi/sse_writer.go`, `job_events_handler.go`, `backend/internal/adapter/memory/job_store.go`, `subscriber.go`.

## Errors

**FastAPI.** Raise `HTTPException` or a custom exception; `@app.exception_handler` turns it into a response; anything else becomes a 500.

**Go here.** Errors are values. The domain defines sentinels and typed errors (`domain.ErrBodyTooLarge`, `domain.RateLimitedError`), functions return them wrapped with `%w`, callers test with `errors.Is` and `errors.As`. `app.ErrorCodeOf` maps an error to a stable `domain.ErrorCode`, and `ProblemMapper` is the one place that maps a code to an HTTP status, a `Retry-After` header and an `application/problem+json` body. An unexpected error is logged and shown as a generic 500, so no internal detail leaks. A panic is caught by a middleware and answered the same way.

**Why.** There is no exception to unwind, so every `if err != nil` is a decision point, and the mapping must be centralised by hand. The benefit: the wire vocabulary is one enum shared by the job failure, the HTTP answer and the contract test.

**Files.** `backend/internal/app/error_code_of.go`, `backend/internal/domain/error_code.go`, `backend/internal/adapter/httpapi/problem_mapper.go`, `problem.go`, `write_problem.go`.

## Middleware

**FastAPI.** Starlette middleware (`@app.middleware("http")` or `BaseHTTPMiddleware`) wraps the ASGI app.

**Go here.** A middleware is a function `func(http.Handler) http.Handler`, composed by plain nesting in `NewRouter`: request id, then logging, then panic recovery, then the mux. Logging needs the status code the handler wrote, so it wraps the writer in a `statusRecorder`. That wrapper implements `Unwrap`, which keeps `http.ResponseController` working for flush and deadlines.

**Why.** `ResponseWriter` is an interface and the status is write-only, so observing it means wrapping. Forgetting `Unwrap` breaks streaming without any compile error, which is why it is called out.

**Files.** `backend/internal/adapter/httpapi/router.go`, `request_id_middleware.go`, `log_middleware.go`, `recover_middleware.go`, `status_recorder.go`.

## Configuration

**FastAPI.** `pydantic-settings` reads, types and validates environment variables into a `Settings` class.

**Go here.** `config.Load(getenv)` reads the environment through an injected `getenv` function, validates the address, the log level and the log format, and returns a struct or an `InvalidEnvError` naming the variable. Names and defaults are constants.

**Why.** No library is needed for five variables, and injecting `getenv` lets a test pass a map instead of touching the process environment.

**Files.** `backend/internal/config/load.go`, `invalid_env_error.go`, `backend/internal/constants/env.go`, `defaults.go`.

## Typing and linting

**FastAPI.** Type hints are optional and checked by mypy or pyright; ruff lints and formats.

**Go here.** The compiler is the type checker, `gofmt` the formatter, `go vet` ships with the toolchain. `golangci-lint` adds the rules of this repo: `depguard` for the layers, `mnd` for magic numbers, `exhaustive` for enum switches, `gochecknoglobals`, `errorlint`, `noctx`, `sloglint`. Two custom checks enforce one type per file (`backend/tools/onetype`) and the layer imports (`architecture_test.go`).

**Why.** Types are mandatory, so the linters spend their effort on design rules. Go has no enums, so `type X string` plus a `const` block plus a `Parse` function, and `exhaustive` makes every `switch` on one complete.

**Files.** `backend/.golangci.yml`, `backend/tools/onetype`, `backend/internal/architecture/architecture_test.go`, `backend/internal/domain/highlight_kind.go`.

## Testing

**FastAPI.** pytest, fixtures, `TestClient`, `monkeypatch` and `unittest.mock`.

**Go here.** `go test` with the standard `testing` package. Table-driven tests and `t.Run` subtests (the title carries the `T-RW-GO-NNN` code). HTTP handlers are tested through `net/http/httptest` against the real router. The GitHub adapter is tested against an `httptest` server that serves recorded answers. There is no mocking framework: ports are small interfaces, so a hand-written fake is a few lines (`internal/testdoubles`). `-race` runs on every test.

**Why.** Constructor injection means a test builds the object with fakes; nothing is patched at runtime.

**Files.** `backend/internal/adapter/httpapi/api_harness_test.go`, `start_wrapped_handler_test.go`, `backend/internal/adapter/github/fake_github_server_test.go`, `backend/internal/testdoubles/`.

## Packaging and deployment

**FastAPI.** A virtualenv with the dependencies, run by uvicorn or gunicorn behind a proxy; the image carries the interpreter and the packages.

**Go here.** One static binary (`CGO_ENABLED=0`), copied with the built web app into a distroless `nonroot` image with no shell. A `HEALTHCHECK` runs `server healthcheck`, a sub-command of the same binary, so no curl is needed. The server handles `SIGTERM` itself: it drains requests and cancels jobs.

**Why.** The runtime is compiled in, so there is nothing to install. The image holds one file plus the static folder.

**Files.** `Dockerfile`, `compose.yaml`, `backend/cmd/server/healthcheck.go`, `docs/deploy.md`.

## What FastAPI gives for free that Go makes you write

- Body validation and coercion, and the 422 answer: see decoding above.
- OpenAPI and an interactive `/docs`: the contract here is written and tested by hand.
- Query and path parameter parsing into typed values: `r.PathValue` and `r.URL.Query()` return strings.
- Background tasks and a place for dependencies: the `JobRunner` and `main.go`.
- Automatic exception-to-response mapping: `ProblemMapper`.
- CORS, gzip and sessions as ready-made middleware: not needed here (same origin, no cookies), but each would be written or imported.

## What Go gives for free that Python needs a tool for

- Cross-compilation: `GOOS=linux GOARCH=arm64 go build`, no toolchain per target.
- A race detector: `go test -race`, used by `just test-go`.
- `go vet`, `gofmt`, `go test` and the module system in the toolchain itself; no pip, black or pytest.
- A static binary with a start-up in milliseconds, no interpreter or virtualenv.
- Real parallelism on every core without a process pool.
- Graceful shutdown and timeouts in `net/http` (`Server.Shutdown`, `ReadHeaderTimeout`).
