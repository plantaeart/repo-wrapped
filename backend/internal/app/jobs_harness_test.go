package app_test

import (
	"context"
	"log/slog"
	"testing"
	"time"

	"repowrapped/internal/adapter/idgen"
	"repowrapped/internal/adapter/memory"
	"repowrapped/internal/analysis"
	"repowrapped/internal/app"
	"repowrapped/internal/domain"
	"repowrapped/internal/testdoubles"
)

const (
	repoURL      = "https://a.test/o/r"
	waitTimeout  = 5 * time.Second
	shutdownWait = 5 * time.Second
)

// harness wires the job use cases over the memory adapters and a stub provider.
type harness struct {
	clock    *testdoubles.FixedClock
	store    *memory.JobStore
	cache    *memory.ResultCache
	history  *testdoubles.MemoryHistoryStore
	runner   *app.JobRunner
	start    *app.StartWrapped
	cancel   *app.CancelJob
	provider *testdoubles.StubProvider
}

func newHarness(t *testing.T, capacity int, provider *testdoubles.StubProvider) *harness {
	t.Helper()
	clock := &testdoubles.FixedClock{Time: time.Date(2026, 1, 10, 12, 0, 0, 0, time.UTC)}
	registry, err := app.NewProviderRegistry(provider)
	if err != nil {
		t.Fatal(err)
	}
	store, cache, history := memory.NewJobStore(clock), memory.NewResultCache(clock), testdoubles.NewMemoryHistoryStore()
	runner := app.NewJobRunner(store, cache, history, analysis.NewDefaultRegistry(clock), slog.New(slog.DiscardHandler), capacity)
	t.Cleanup(func() {
		ctx, cancel := context.WithTimeout(context.Background(), shutdownWait)
		defer cancel()
		if err := runner.Shutdown(ctx); err != nil {
			t.Errorf("shutdown: %v", err)
		}
	})
	return &harness{
		clock: clock, store: store, cache: cache, history: history, runner: runner, provider: provider,
		start:  app.NewStartWrapped(registry, idgen.RandomIDGenerator{}, clock, store, cache, runner),
		cancel: app.NewCancelJob(store, runner),
	}
}

// stubWith is a provider claiming a.test with commits by ann and bob.
func stubWith(truncated bool) *testdoubles.StubProvider {
	t0 := time.Date(2026, 1, 5, 9, 0, 0, 0, time.UTC)
	history := testdoubles.NewHistory().Commit("ann", t0, 10, 2).Commit("bob", t0.Add(24*time.Hour), 5, 1)
	return &testdoubles.StubProvider{
		FakeProvider: fake(kindA, "a.test"),
		Repo:         domain.Repository{Ref: domain.RepoRef{Provider: kindA, Owner: "o", Name: "r"}, CreatedAt: t0},
		History:      domain.CommitHistory{Commits: history.Commits(), Truncated: truncated},
	}
}

// waitEnded returns the job's whole event log once its channel closes after the terminal event.
func waitEnded(t *testing.T, store *memory.JobStore, id domain.JobID) []domain.JobEvent {
	t.Helper()
	ch, err := store.Subscribe(t.Context(), id, 0)
	if err != nil {
		t.Fatal(err)
	}
	var events []domain.JobEvent
	timeout := time.After(waitTimeout)
	for {
		select {
		case e, ok := <-ch:
			if !ok {
				return events
			}
			events = append(events, e)
		case <-timeout:
			t.Fatalf("job %s did not end; events so far: %+v", id, events)
		}
	}
}

func mustStart(t *testing.T, h *harness, req domain.WrappedRequest, token string) domain.JobID {
	t.Helper()
	id, err := h.start.Execute(req, credentials(token))
	if err != nil {
		t.Fatal(err)
	}
	return id
}

func mustGet(t *testing.T, store *memory.JobStore, id domain.JobID) domain.Job {
	t.Helper()
	job, err := store.Get(id)
	if err != nil {
		t.Fatal(err)
	}
	return job
}
