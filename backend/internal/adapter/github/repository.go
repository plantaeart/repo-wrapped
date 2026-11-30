package github

import (
	"context"

	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

func (p *Provider) Repository(ctx context.Context, ref domain.RepoRef, creds port.Credentials) (domain.Repository, error) {
	token, err := tokenFor(creds, p.defaultToken)
	if err != nil {
		return domain.Repository{}, err
	}
	var resp repositoryResponse
	if err := p.graphQL.do(ctx, token, queryRepository, repoVars(ref), &resp); err != nil {
		return domain.Repository{}, err
	}
	r := resp.Repository
	canonical, err := domain.NewRepoRef(domain.ProviderGitHub, r.Owner.Login, r.Name)
	if err != nil {
		return domain.Repository{}, err
	}
	repo := domain.Repository{
		Ref:         canonical,
		Description: r.Description,
		URL:         r.URL,
		Stars:       r.StargazerCount,
		CreatedAt:   r.CreatedAt.UTC(),
	}
	if r.DefaultBranchRef != nil {
		repo.DefaultBranch = r.DefaultBranchRef.Name
	}
	return repo, nil
}
