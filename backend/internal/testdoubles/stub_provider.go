package testdoubles

import (
	"context"
	"sync"
	"sync/atomic"

	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

// StubProvider is a FakeProvider that answers with canned data. Repository blocks on Gate (when set) until it
// is closed or the context ends, and signals Entered first; it fails with Err when set.
type StubProvider struct {
	*FakeProvider
	Repo      domain.Repository
	History   domain.CommitHistory
	PRs       domain.PullRequestHistory
	Langs     []domain.LanguageShare
	Contribs  []domain.Contributor
	Err       error
	Gate      chan struct{}
	Entered   chan struct{}
	RepoCalls atomic.Int32

	mu     sync.Mutex
	ctxErr error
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

func (s *StubProvider) Commits(_ context.Context, _ domain.RepoRef, _ port.Credentials, opts port.FetchOptions) (domain.CommitHistory, error) {
	if opts.OnPage != nil {
		opts.OnPage(len(s.History.Commits))
	}
	return s.History, nil
}

func (s *StubProvider) PullRequests(context.Context, domain.RepoRef, port.Credentials, port.FetchOptions) (domain.PullRequestHistory, error) {
	return s.PRs, nil
}

func (s *StubProvider) Languages(context.Context, domain.RepoRef, port.Credentials) ([]domain.LanguageShare, error) {
	return s.Langs, nil
}

// TopContributors returns the first limit canned contributors.
func (s *StubProvider) TopContributors(_ context.Context, _ domain.RepoRef, _ port.Credentials, limit int) ([]domain.Contributor, error) {
	return s.Contribs[:min(limit, len(s.Contribs))], nil
}
