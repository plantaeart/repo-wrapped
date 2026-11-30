package analysis

import (
	"slices"

	"repowrapped/internal/domain"
)

// applyFilter fills Commits and narrows PullRequests to the filter's contributor.
func applyFilter(in Input) (Input, error) {
	if in.Filter.IsGlobal() {
		in.Commits = in.AllCommits
		return in, nil
	}
	in.Commits = slices.DeleteFunc(slices.Clone(in.AllCommits), func(c domain.Commit) bool {
		return !in.Filter.Matches(c.AuthorLogin)
	})
	in.PullRequests = slices.DeleteFunc(slices.Clone(in.PullRequests), func(p domain.PullRequest) bool {
		return !in.Filter.Matches(p.AuthorLogin)
	})
	if len(in.Commits) == 0 && len(in.PullRequests) == 0 {
		return Input{}, domain.ErrContributorNotFound
	}
	return in, nil
}
