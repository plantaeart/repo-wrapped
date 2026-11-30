package domain

import "time"

// Commit is one commit of the default branch.
type Commit struct {
	SHA         string
	Headline    string
	AuthorID    string
	AuthorLogin string
	AuthorName  string
	CommittedAt time.Time
	Additions   int
	Deletions   int
}
