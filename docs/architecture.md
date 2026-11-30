# Architecture

## Adding a provider

1. Create `backend/internal/adapter/<name>/` (it imports `domain`, `port` and `constants` only, never another adapter).
2. Write its URL parser (`ParseURL`: claim only your hosts, return `domain.ErrInvalidURL` for a claimed but malformed URL).
3. Write the provider implementing `port.RepoProvider`, translating every failure to a domain error (never put a token in an error), and add the value to `domain.Provider`.
4. Test it against recorded answers served by an `httptest` server.
5. Add one line in `cmd/server/main.go`: the provider in `app.NewProviderRegistry(...)`.

## Wrapped job flow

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

The token travels only on the POST (and on `GET /repos/contributors`); the job never stores it. The contract of
every route is `backend/api/openapi.yaml`, kept equal to the router by a Go test.
