# Architecture

## Adding a provider

1. Create `backend/internal/adapter/<name>/` (it imports `domain`, `port` and `constants` only, never another adapter).
2. Write its URL parser (`ParseURL`: claim only your hosts, return `domain.ErrInvalidURL` for a claimed but malformed URL).
3. Write the provider implementing `port.RepoProvider`, translating every failure to a domain error (never put a token in an error), and add the value to `domain.Provider`.
4. Test it against recorded answers served by an `httptest` server.
5. Add one line in `cmd/server/main.go`: the provider in `app.NewProviderRegistry(...)`.
