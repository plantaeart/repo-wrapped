package domain

import "time"

// BiggestCommitHighlight is the commit with the most changed lines.
type BiggestCommitHighlight struct {
	SHA         string    `json:"sha"`
	Headline    string    `json:"headline"`
	Author      string    `json:"author"`
	AuthorLogin string    `json:"authorLogin,omitempty"`
	Additions   int       `json:"additions"`
	Deletions   int       `json:"deletions"`
	CommittedAt time.Time `json:"committedAt"`
}

func (BiggestCommitHighlight) HighlightKind() HighlightKind { return HighlightKindBiggestCommit }
