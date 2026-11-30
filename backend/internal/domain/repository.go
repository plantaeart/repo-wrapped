package domain

import "time"

// Repository is the card of a repository.
type Repository struct {
	Ref           RepoRef   `json:"ref"`
	Description   string    `json:"description"`
	URL           string    `json:"url"`
	DefaultBranch string    `json:"defaultBranch"`
	Stars         int       `json:"stars"`
	CreatedAt     time.Time `json:"createdAt"`
}
