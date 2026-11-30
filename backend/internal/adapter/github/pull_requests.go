package github

import (
	"context"

	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

// PullRequests pages through the pull requests, newest first.
func (p *Provider) PullRequests(ctx context.Context, ref domain.RepoRef, creds port.Credentials, opts port.FetchOptions) (domain.PullRequestHistory, error) {
	token, err := tokenFor(creds, p.defaultToken)
	if err != nil {
		return domain.PullRequestHistory{}, err
	}
	prs, truncated, err := paginate(ctx, opts, func(after string) (page[domain.PullRequest], error) {
		var resp pullRequestsResponse
		if err := p.graphQL.do(ctx, token, queryPullRequests, pageVars(ref, after), &resp); err != nil {
			return page[domain.PullRequest]{}, err
		}
		list := resp.Repository.PullRequests
		items := make([]domain.PullRequest, len(list.Nodes))
		for i, n := range list.Nodes {
			pr, err := n.toPullRequest()
			if err != nil {
				return page[domain.PullRequest]{}, err
			}
			items[i] = pr
		}
		return page[domain.PullRequest]{items: items, hasNext: list.PageInfo.HasNextPage, cursor: list.PageInfo.EndCursor}, nil
	})
	if err != nil {
		return domain.PullRequestHistory{}, err
	}
	return domain.PullRequestHistory{PullRequests: prs, Truncated: truncated}, nil
}
