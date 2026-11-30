package domain

import "time"

// PullRequest is one pull request; MergedAt is nil unless the state is merged.
type PullRequest struct {
	Number      int
	AuthorLogin string
	State       PullRequestState
	CreatedAt   time.Time
	MergedAt    *time.Time
	Additions   int
	Deletions   int
}
