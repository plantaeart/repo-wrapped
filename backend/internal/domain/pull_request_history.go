package domain

// PullRequestHistory is the newest pull requests, capped; Truncated says older ones were left out.
type PullRequestHistory struct {
	PullRequests []PullRequest
	Truncated    bool
}
