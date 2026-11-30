package testdoubles

import (
	"context"

	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

// FakeProvider is a RepoProvider whose reads return zero values; the embedded parser decides what it claims.
type FakeProvider struct {
	*FakeURLParser
	Kind domain.Provider
}

var _ port.RepoProvider = (*FakeProvider)(nil)

func (f *FakeProvider) Provider() domain.Provider { return f.Kind }

func (f *FakeProvider) Repository(context.Context, domain.RepoRef, port.Credentials) (domain.Repository, error) {
	return domain.Repository{}, nil
}

func (f *FakeProvider) TopContributors(context.Context, domain.RepoRef, port.Credentials, int) ([]domain.Contributor, error) {
	return nil, nil
}

func (f *FakeProvider) Commits(context.Context, domain.RepoRef, port.Credentials, port.FetchOptions) (domain.CommitHistory, error) {
	return domain.CommitHistory{}, nil
}

func (f *FakeProvider) PullRequests(context.Context, domain.RepoRef, port.Credentials, port.FetchOptions) (domain.PullRequestHistory, error) {
	return domain.PullRequestHistory{}, nil
}

func (f *FakeProvider) Languages(context.Context, domain.RepoRef, port.Credentials) ([]domain.LanguageShare, error) {
	return nil, nil
}
