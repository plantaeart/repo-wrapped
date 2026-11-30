package testdoubles

import (
	"fmt"
	"strings"
	"time"

	"repowrapped/internal/domain"
)

// History builds commits and pull requests for analysis tests:
// NewHistory().Commit("ann", at, 10, 2).MergedPullRequest("bob", at, time.Hour).
type History struct {
	commits      []domain.Commit
	pullRequests []domain.PullRequest
}

func NewHistory() *History { return &History{} }

// Commit appends a commit by login; its SHA is sha<n> in call order.
func (h *History) Commit(login string, at time.Time, additions, deletions int) *History {
	h.commits = append(h.commits, domain.Commit{
		SHA:         fmt.Sprintf("sha%d", len(h.commits)+1),
		AuthorID:    strings.ToLower(login),
		AuthorLogin: login,
		AuthorName:  login,
		CommittedAt: at,
		Additions:   additions,
		Deletions:   deletions,
	})
	return h
}

// Headline sets the headline of the last commit.
func (h *History) Headline(headline string) *History {
	h.commits[len(h.commits)-1].Headline = headline
	return h
}

// OpenPullRequest appends a pull request that is still open.
func (h *History) OpenPullRequest(login string, createdAt time.Time) *History {
	h.pullRequests = append(h.pullRequests, domain.PullRequest{
		Number:      len(h.pullRequests) + 1,
		AuthorLogin: login,
		State:       domain.PullRequestStateOpen,
		CreatedAt:   createdAt,
	})
	return h
}

// MergedPullRequest appends a pull request merged mergeAfter after its creation.
func (h *History) MergedPullRequest(login string, createdAt time.Time, mergeAfter time.Duration) *History {
	mergedAt := createdAt.Add(mergeAfter)
	h.pullRequests = append(h.pullRequests, domain.PullRequest{
		Number:      len(h.pullRequests) + 1,
		AuthorLogin: login,
		State:       domain.PullRequestStateMerged,
		CreatedAt:   createdAt,
		MergedAt:    &mergedAt,
	})
	return h
}

func (h *History) Commits() []domain.Commit { return h.commits }

func (h *History) PullRequests() []domain.PullRequest { return h.pullRequests }
