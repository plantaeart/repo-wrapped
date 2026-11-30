package port

import (
	"context"

	"repowrapped/internal/domain"
)

// RepoProvider reads repository data from one source (GitHub, later others).
type RepoProvider interface {
	RepoURLParser
	Provider() domain.Provider
	Repository(ctx context.Context, ref domain.RepoRef, creds Credentials) (domain.Repository, error)
	TopContributors(ctx context.Context, ref domain.RepoRef, creds Credentials, limit int) ([]domain.Contributor, error)
	Commits(ctx context.Context, ref domain.RepoRef, creds Credentials, opts FetchOptions) (domain.CommitHistory, error)
	PullRequests(ctx context.Context, ref domain.RepoRef, creds Credentials, opts FetchOptions) (domain.PullRequestHistory, error)
	Languages(ctx context.Context, ref domain.RepoRef, creds Credentials) ([]domain.LanguageShare, error)
}
