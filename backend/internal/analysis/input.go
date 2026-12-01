package analysis

import (
	"time"

	"repowrapped/internal/domain"
)

// Input is everything the strategies read. The caller fills Repo, AllCommits, PullRequests (unfiltered),
// Languages, Filter and Truncated; Registry.Run fills Commits (filtered) and Now, and narrows AllCommits to the period and PullRequests.
type Input struct {
	Repo         domain.Repository
	AllCommits   []domain.Commit
	Commits      []domain.Commit
	PullRequests []domain.PullRequest
	Languages    []domain.LanguageShare
	Filter       domain.Filter
	Truncated    bool
	Now          time.Time
}
