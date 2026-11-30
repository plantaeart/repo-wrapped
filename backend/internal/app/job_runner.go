package app

import (
	"context"
	"log/slog"
	"sync"

	"repowrapped/internal/analysis"
	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

const internalFailureMessage = "internal error"

// JobRunner executes jobs in the background. Job contexts derive from its own context, never from a request.
type JobRunner struct {
	store    port.JobStore
	cache    port.ResultCache
	analyzer *analysis.Registry
	logger   *slog.Logger

	ctx   context.Context
	stop  context.CancelFunc
	slots chan struct{}
	wg    sync.WaitGroup

	mu      sync.Mutex
	cancels map[domain.JobID]context.CancelFunc
}

// NewJobRunner allows at most capacity jobs at once.
func NewJobRunner(store port.JobStore, cache port.ResultCache, analyzer *analysis.Registry, logger *slog.Logger, capacity int) *JobRunner {
	ctx, stop := context.WithCancel(context.Background())
	return &JobRunner{
		store: store, cache: cache, analyzer: analyzer, logger: logger,
		ctx: ctx, stop: stop,
		slots:   make(chan struct{}, capacity),
		cancels: map[domain.JobID]context.CancelFunc{},
	}
}

// Shutdown cancels every running job and waits for them until ctx ends.
func (r *JobRunner) Shutdown(ctx context.Context) error {
	r.stop()
	done := make(chan struct{})
	go func() {
		r.wg.Wait()
		close(done)
	}()
	select {
	case <-done:
		return nil
	case <-ctx.Done():
		return ctx.Err()
	}
}

// launch stores the job and runs it in the background, or returns ErrCapacity when every slot is taken.
func (r *JobRunner) launch(w jobWork) error {
	select {
	case r.slots <- struct{}{}:
	default:
		return domain.ErrCapacity
	}
	r.store.Create(w.Job)
	ctx, cancel := context.WithCancel(r.ctx)
	r.mu.Lock()
	r.cancels[w.Job.ID] = cancel
	r.mu.Unlock()
	r.wg.Add(1)
	go r.run(ctx, w)
	return nil
}

// cancel stops the job's work; unknown or finished ids are ignored.
func (r *JobRunner) cancel(id domain.JobID) {
	r.mu.Lock()
	cancel := r.cancels[id]
	r.mu.Unlock()
	if cancel != nil {
		cancel()
	}
}

func (r *JobRunner) run(ctx context.Context, w jobWork) {
	defer r.wg.Done()
	defer func() { <-r.slots }()
	defer func() {
		r.cancel(w.Job.ID) // releases the job context, which the runner context would otherwise keep alive
		r.mu.Lock()
		delete(r.cancels, w.Job.ID)
		r.mu.Unlock()
	}()

	wrapped, err := r.build(ctx, w)
	switch {
	case err == nil:
		if w.CacheKey != "" {
			r.cache.Put(w.CacheKey, wrapped)
		}
		r.finish(w.Job.ID, domain.JobStatusSucceeded, domain.JobEvent{Type: domain.JobEventTypeResult, Result: &wrapped})
	case ctx.Err() != nil:
		r.finish(w.Job.ID, domain.JobStatusCancelled, domain.JobEvent{Type: domain.JobEventTypeCancelled})
	default:
		failure := r.failureOf(w.Job.ID, err)
		r.finish(w.Job.ID, domain.JobStatusFailed, domain.JobEvent{Type: domain.JobEventTypeFailed, Failure: &failure})
	}
}

func (r *JobRunner) build(ctx context.Context, w jobWork) (domain.Wrapped, error) {
	id := w.Job.ID
	r.progress(id, domain.JobStageResolving, 0)

	r.progress(id, domain.JobStageRepository, 0)
	repo, err := w.Provider.Repository(ctx, w.Ref, w.Creds)
	if err != nil {
		return domain.Wrapped{}, err
	}

	r.progress(id, domain.JobStageCommits, 0)
	commits, err := w.Provider.Commits(ctx, w.Ref, w.Creds, port.FetchOptions{
		Limit:  constants.MaxCommits,
		OnPage: func(n int) { r.progress(id, domain.JobStageCommits, n) },
	})
	if err != nil {
		return domain.Wrapped{}, err
	}

	r.progress(id, domain.JobStagePullRequests, 0)
	pulls, err := w.Provider.PullRequests(ctx, w.Ref, w.Creds, port.FetchOptions{
		Limit:  constants.MaxPullRequests,
		OnPage: func(n int) { r.progress(id, domain.JobStagePullRequests, n) },
	})
	if err != nil {
		return domain.Wrapped{}, err
	}

	r.progress(id, domain.JobStageLanguages, 0)
	languages, err := w.Provider.Languages(ctx, w.Ref, w.Creds)
	if err != nil {
		return domain.Wrapped{}, err
	}

	r.progress(id, domain.JobStageAnalysing, 0)
	return r.analyzer.Run(analysis.Input{
		Repo:         repo,
		AllCommits:   commits.Commits,
		PullRequests: pulls.PullRequests,
		Languages:    languages,
		Filter:       w.Job.Request.Filter(),
		Truncated:    commits.Truncated || pulls.Truncated,
	}, nil)
}

func (r *JobRunner) progress(id domain.JobID, stage domain.JobStage, count int) {
	event := domain.JobEvent{Type: domain.JobEventTypeProgress, Stage: stage, Count: count}
	if err := r.store.Append(id, event); err != nil {
		r.logger.Warn("job progress lost", "job", id, "err", err)
	}
}

func (r *JobRunner) finish(id domain.JobID, status domain.JobStatus, event domain.JobEvent) {
	if err := r.store.Finish(id, status, event); err != nil {
		r.logger.Warn("job result lost", "job", id, "err", err)
	}
}

// failureOf keeps the message of an expected error; anything else is logged and shown as a generic one.
func (r *JobRunner) failureOf(id domain.JobID, err error) domain.Failure {
	code := ErrorCodeOf(err)
	if code == domain.ErrorCodeServerInternal {
		r.logger.Error("job failed", "job", id, "err", err)
		return domain.Failure{Code: code, Message: internalFailureMessage}
	}
	return domain.Failure{Code: code, Message: err.Error()}
}
