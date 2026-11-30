package github

import (
	"context"

	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

// Commits pages through the default branch history, newest first.
func (p *Provider) Commits(ctx context.Context, ref domain.RepoRef, creds port.Credentials, opts port.FetchOptions) (domain.CommitHistory, error) {
	token, err := tokenFor(creds, p.defaultToken)
	if err != nil {
		return domain.CommitHistory{}, err
	}
	commits, truncated, err := paginate(ctx, opts, func(after string) (page[domain.Commit], error) {
		var resp commitsResponse
		if err := p.graphQL.do(ctx, token, queryCommits, pageVars(ref, after), &resp); err != nil {
			return page[domain.Commit]{}, err
		}
		branch := resp.Repository.DefaultBranchRef
		if branch == nil { // an empty repository has no default branch
			return page[domain.Commit]{}, nil
		}
		history := branch.Target.History
		items := make([]domain.Commit, len(history.Nodes))
		for i, n := range history.Nodes {
			items[i] = n.toCommit()
		}
		return page[domain.Commit]{items: items, hasNext: history.PageInfo.HasNextPage, cursor: history.PageInfo.EndCursor}, nil
	})
	if err != nil {
		return domain.CommitHistory{}, err
	}
	return domain.CommitHistory{Commits: commits, Truncated: truncated}, nil
}
