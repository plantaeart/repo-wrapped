package app

import (
	"strings"
	"time"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

const cacheKeySeparator = "#"

// StartWrapped starts a Wrapped job, or answers at once from the cache.
type StartWrapped struct {
	providers *ProviderRegistry
	ids       port.IDGenerator
	clock     port.Clock
	store     port.JobStore
	cache     port.ResultCache
	runner    *JobRunner
}

func NewStartWrapped(providers *ProviderRegistry, ids port.IDGenerator, clock port.Clock, store port.JobStore, cache port.ResultCache, runner *JobRunner) *StartWrapped {
	return &StartWrapped{providers: providers, ids: ids, clock: clock, store: store, cache: cache, runner: runner}
}

// Execute returns the id of the new job. A request with its own token never reads or writes the cache,
// because its result may hold data private to that token.
func (s *StartWrapped) Execute(req domain.WrappedRequest, creds port.Credentials) (domain.JobID, error) {
	provider, ref, err := s.providers.Resolve(req.RepoURL)
	if err != nil {
		return "", err
	}
	if err := req.ValidateAt(s.clock.Now()); err != nil {
		return "", err
	}
	job := domain.Job{ID: s.ids.NewJobID(), Request: req, Status: domain.JobStatusQueued, CreatedAt: s.clock.Now()}

	var key string
	if creds.Token == "" {
		key = cacheKey(ref, req)
		if cached, ok := s.cache.Get(key); ok {
			s.store.Create(job)
			event := domain.JobEvent{Type: domain.JobEventTypeResult, Result: &cached}
			return job.ID, s.store.Finish(job.ID, domain.JobStatusSucceeded, event)
		}
	}
	if err := s.runner.launch(jobWork{Job: job, Provider: provider, Ref: ref, Creds: creds, CacheKey: key}); err != nil {
		return "", err
	}
	return job.ID, nil
}

// cacheKey tells apart repository, contributor and period; an open side of the period stays empty.
func cacheKey(ref domain.RepoRef, req domain.WrappedRequest) string {
	return strings.Join([]string{ref.Key(), strings.ToLower(req.Login), formatDay(req.From), formatDay(req.To)}, cacheKeySeparator)
}

func formatDay(t time.Time) string {
	if t.IsZero() {
		return ""
	}
	return t.Format(constants.DateLayout)
}
