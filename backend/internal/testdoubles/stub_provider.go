package testdoubles

import (
	"context"
	"slices"
	"sync"
	"sync/atomic"

	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

// StubProvider is a FakeProvider that answers with canned data. Repository blocks on Gate (when set) until it
// is closed or the context ends, and signals Entered first; it fails with Err when set. Commits keeps the
// commits inside the requested [Since, Until), waits on CommitsGate (when set) like Repository does on Gate
// and fails with CommitsErr when set.
type StubProvider struct {
	*FakeProvider
	Repo        domain.Repository
	History     domain.CommitHistory
	PRs         domain.PullRequestHistory
	Langs       []domain.LanguageShare
	Contribs    []domain.Contributor
	Err         error
	Gate        chan struct{}
	CommitsGate chan struct{}
	CommitsErr  error
	Entered     chan struct{}
	// CommitOpts and PullOpts are the options of the last Commits and PullRequests calls (read after the job ended).
	CommitOpts port.FetchOptions
	PullOpts   port.FetchOptions
	RepoCalls  atomic.Int32

	mu        sync.Mutex
	ctxErr    error
	commitLog []port.FetchOptions
}

var _ port.RepoProvider = (*StubProvider)(nil)

// CtxErr is the context error Repository saw when it was released, nil if it was not cancelled.
func (s *StubProvider) CtxErr() error {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.ctxErr
}

func (s *StubProvider) Repository(ctx context.Context, _ domain.RepoRef, _ port.Credentials) (domain.Repository, error) {
	s.RepoCalls.Add(1)
	if s.Entered != nil {
		s.Entered <- struct{}{}
	}
	if s.Gate != nil {
		select {
		case <-s.Gate:
		case <-ctx.Done():
			s.mu.Lock()
			s.ctxErr = ctx.Err()
			s.mu.Unlock()
			return domain.Repository{}, ctx.Err()
		}
	}
	return s.Repo, s.Err
}

// CommitCalls is the options of every Commits call so far, in order.
func (s *StubProvider) CommitCalls() []port.FetchOptions {
	s.mu.Lock()
	defer s.mu.Unlock()
	return slices.Clone(s.commitLog)
}

func (s *StubProvider) Commits(ctx context.Context, _ domain.RepoRef, _ port.Credentials, opts port.FetchOptions) (domain.CommitHistory, error) {
	s.mu.Lock()
	s.CommitOpts = opts
	s.commitLog = append(s.commitLog, opts)
	s.mu.Unlock()
	if s.CommitsGate != nil {
		select {
		case <-s.CommitsGate:
		case <-ctx.Done():
			return domain.CommitHistory{}, ctx.Err()
		}
	}
	if s.CommitsErr != nil {
		return domain.CommitHistory{}, s.CommitsErr
	}
	history := s.History
	history.Commits = slices.DeleteFunc(slices.Clone(history.Commits), func(c domain.Commit) bool {
		return !opts.Since.IsZero() && c.CommittedAt.Before(opts.Since) || !opts.Until.IsZero() && !c.CommittedAt.Before(opts.Until)
	})
	if opts.OnTotal != nil {
		opts.OnTotal(len(history.Commits))
	}
	if opts.OnPage != nil {
		opts.OnPage(len(history.Commits))
	}
	return history, nil
}

func (s *StubProvider) PullRequests(_ context.Context, _ domain.RepoRef, _ port.Credentials, opts port.FetchOptions) (domain.PullRequestHistory, error) {
	s.mu.Lock()
	s.PullOpts = opts
	s.mu.Unlock()
	return s.PRs, nil
}

func (s *StubProvider) Languages(context.Context, domain.RepoRef, port.Credentials) ([]domain.LanguageShare, error) {
	return s.Langs, nil
}

// TopContributors returns the first limit canned contributors.
func (s *StubProvider) TopContributors(_ context.Context, _ domain.RepoRef, _ port.Credentials, limit int) ([]domain.Contributor, error) {
	return s.Contribs[:min(limit, len(s.Contribs))], nil
}
