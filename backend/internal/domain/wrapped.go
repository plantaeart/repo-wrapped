package domain

import "time"

// Wrapped is the finished story of a repository, global or for one contributor.
type Wrapped struct {
	Repo        Repository  `json:"repo"`
	Filter      Filter      `json:"filter"`
	GeneratedAt time.Time   `json:"generatedAt"`
	Partial     bool        `json:"partial"`
	Highlights  []Highlight `json:"highlights"`
}
