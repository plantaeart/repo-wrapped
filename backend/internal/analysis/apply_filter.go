package analysis

import (
	"slices"

	"repowrapped/internal/domain"
)

// applyFilter narrows AllCommits to the period, fills Commits (the contributor's share of them) and narrows
// PullRequests to the contributor and period.
func applyFilter(in Input) (Input, error) {
	if in.Filter.IsGlobal() && !in.Filter.HasPeriod() {
		in.Commits = in.AllCommits
		return in, nil
	}
	in.AllCommits = slices.DeleteFunc(slices.Clone(in.AllCommits), func(c domain.Commit) bool {
		return !in.Filter.Contains(c.CommittedAt)
	})
	in.Commits = slices.DeleteFunc(slices.Clone(in.AllCommits), func(c domain.Commit) bool {
		return !in.Filter.Matches(c.AuthorLogin)
	})
	in.PullRequests = slices.DeleteFunc(slices.Clone(in.PullRequests), func(p domain.PullRequest) bool {
		return !in.Filter.Matches(p.AuthorLogin) || !in.Filter.Contains(p.CreatedAt)
	})
	if len(in.Commits) == 0 && len(in.PullRequests) == 0 {
		if in.Filter.IsGlobal() {
			return Input{}, domain.ErrNotEnoughData
		}
		return Input{}, domain.ErrContributorNotFound
	}
	return in, nil
}
