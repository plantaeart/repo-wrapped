package github

import (
	"fmt"
	"time"

	"repowrapped/internal/domain"
)

type pullRequestNode struct {
	Number    int        `json:"number"`
	State     string     `json:"state"`
	CreatedAt time.Time  `json:"createdAt"`
	MergedAt  *time.Time `json:"mergedAt"`
	Additions int        `json:"additions"`
	Deletions int        `json:"deletions"`
	Author    *struct {
		Login string `json:"login"`
	} `json:"author"` // null for a deleted account
}

func (n pullRequestNode) toPullRequest() (domain.PullRequest, error) {
	pr := domain.PullRequest{
		Number:    n.Number,
		CreatedAt: n.CreatedAt.UTC(),
		Additions: n.Additions,
		Deletions: n.Deletions,
	}
	if n.Author != nil {
		pr.AuthorLogin = n.Author.Login
	}
	switch n.State {
	case stateOpen:
		pr.State = domain.PullRequestStateOpen
	case stateClosed:
		pr.State = domain.PullRequestStateClosed
	case stateMerged:
		pr.State = domain.PullRequestStateMerged
		if n.MergedAt != nil {
			merged := n.MergedAt.UTC()
			pr.MergedAt = &merged
		}
	default:
		return domain.PullRequest{}, fmt.Errorf("%w: unknown pull request state %q", domain.ErrProviderUnavailable, n.State)
	}
	return pr, nil
}
