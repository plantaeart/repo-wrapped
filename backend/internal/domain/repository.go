package domain

import "time"

// Repository is the card of a repository.
type Repository struct {
	Ref           RepoRef
	Description   string
	URL           string
	DefaultBranch string
	Stars         int
	CreatedAt     time.Time
}
