package httpapi_test

import (
	"context"
	"encoding/json"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"sync"
	"testing"
	"time"

	"repowrapped/internal/adapter/httpapi"
	"repowrapped/internal/adapter/idgen"
	"repowrapped/internal/analysis"
	"repowrapped/internal/app"
	"repowrapped/internal/domain"
	"repowrapped/internal/testdoubles"
)

const (
	repoURL      = "https://a.test/o/r"
	shutdownWait = 5 * time.Second
)

// lockedBuffer is a log sink the runner goroutines and the test can both touch.
type lockedBuffer struct {
	mu  sync.Mutex
	buf strings.Builder
}

func (b *lockedBuffer) Write(p []byte) (int, error) {
	b.mu.Lock()
	defer b.mu.Unlock()
	return b.buf.Write(p)
}

func (b *lockedBuffer) String() string {
	b.mu.Lock()
	defer b.mu.Unlock()
	return b.buf.String()
}

// api is the real router over the real use cases, a spy job store and a stub provider claiming a.test.
type api struct {
	handler  http.Handler
	deps     httpapi.Deps
	store    *testdoubles.SpyJobStore
	provider *testdoubles.StubProvider
	clock    *testdoubles.FixedClock
	logs     *lockedBuffer
}

func newAPI(t *testing.T, capacity int) *api {
	t.Helper()
	clock := &testdoubles.FixedClock{Time: time.Date(2026, 1, 10, 12, 0, 0, 0, time.UTC)}
	provider := &testdoubles.StubProvider{
		FakeProvider: &testdoubles.FakeProvider{Kind: domain.ProviderGitHub, FakeURLParser: &testdoubles.FakeURLParser{
			Claim: func(u *url.URL) (domain.RepoRef, bool, error) {
				if u.Hostname() != "a.test" {
					return domain.RepoRef{}, false, nil
				}
				parts := strings.Split(strings.Trim(u.Path, "/"), "/")
				return domain.RepoRef{Provider: domain.ProviderGitHub, Owner: parts[0], Name: parts[1]}, true, nil
			},
		}},
		Repo: domain.Repository{Ref: domain.RepoRef{Provider: domain.ProviderGitHub, Owner: "o", Name: "r"}, CreatedAt: clock.Time},
		Contribs: []domain.Contributor{
			{ID: "ann", Login: "ann", Commits: 9}, {ID: "bob", Login: "bob", Commits: 5},
			{ID: "cy", Login: "cy", Commits: 3}, {ID: "di", Login: "di", Commits: 1},
		},
	}
	registry, err := app.NewProviderRegistry(provider)
	if err != nil {
		t.Fatal(err)
	}
	logs := &lockedBuffer{}
	logger := slog.New(slog.NewTextHandler(logs, nil))
	store, cache := testdoubles.NewSpyJobStore(), testdoubles.NewMapResultCache()
	runner := app.NewJobRunner(store, cache, testdoubles.NewMemoryHistoryStore(), analysis.NewDefaultRegistry(clock), logger, capacity)
	t.Cleanup(func() {
		ctx, cancel := context.WithTimeout(context.Background(), shutdownWait)
		defer cancel()
		if err := runner.Shutdown(ctx); err != nil {
			t.Errorf("shutdown: %v", err)
		}
	})
	deps := httpapi.Deps{
		Providers: registry,
		Start:     app.NewStartWrapped(registry, idgen.RandomIDGenerator{}, clock, store, cache, runner),
		Cancel:    app.NewCancelJob(store, runner),
		Store:     store,
		Clock:     clock,
		Logger:    logger,
	}
	return &api{
		handler: httpapi.NewRouter(httpapi.Routes(deps), nil, logger),
		deps:    deps, store: store, provider: provider, clock: clock, logs: logs,
	}
}

// do serves one request; headers come as name, value pairs.
func (a *api) do(t *testing.T, method, target, body string, headers ...string) *httptest.ResponseRecorder {
	t.Helper()
	req := newRequest(t, method, target, strings.NewReader(body))
	for i := 0; i+1 < len(headers); i += 2 {
		req.Header.Set(headers[i], headers[i+1])
	}
	rec := httptest.NewRecorder()
	a.handler.ServeHTTP(rec, req)
	return rec
}

// newJob stores a queued job with the given id.
func (a *api) newJob(id domain.JobID) {
	a.store.Create(domain.Job{ID: id, Request: domain.WrappedRequest{RepoURL: repoURL}, Status: domain.JobStatusQueued, CreatedAt: a.clock.Time})
}

func (a *api) progress(t *testing.T, id domain.JobID, count int) {
	t.Helper()
	if err := a.store.Append(id, domain.JobEvent{Type: domain.JobEventTypeProgress, Stage: domain.JobStageCommits, Count: count}); err != nil {
		t.Fatal(err)
	}
}

func (a *api) finishWithResult(t *testing.T, id domain.JobID) {
	t.Helper()
	wrapped := domain.Wrapped{Repo: a.provider.Repo, Highlights: []domain.Highlight{{Kind: domain.HighlightKindOverview, Payload: domain.OverviewHighlight{Commits: 2}}}}
	event := domain.JobEvent{Type: domain.JobEventTypeResult, Result: &wrapped}
	if err := a.store.Finish(id, domain.JobStatusSucceeded, event); err != nil {
		t.Fatal(err)
	}
}

func (a *api) finishWithFailure(t *testing.T, id domain.JobID) {
	t.Helper()
	failure := domain.Failure{Code: domain.ErrorCodeRepoNotFound, Message: "gone"}
	if err := a.store.Finish(id, domain.JobStatusFailed, domain.JobEvent{Type: domain.JobEventTypeFailed, Failure: &failure}); err != nil {
		t.Fatal(err)
	}
}

func problemCode(t *testing.T, rec *httptest.ResponseRecorder) domain.ErrorCode {
	t.Helper()
	return decodeProblem(t, rec).Code
}

func decodeBody(t *testing.T, rec *httptest.ResponseRecorder, v any) {
	t.Helper()
	if err := json.NewDecoder(rec.Body).Decode(v); err != nil {
		t.Fatal(err)
	}
}
