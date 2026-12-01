package domain

import "time"

// StoredHistory is a repository's commit history kept locally, newest first. CoveredFrom is the oldest instant
// whose commits are all stored (every commit at or after it is there); zero means the history reaches back to
// the repository's first commit. SyncedAt is the last time it was brought up to date.
type StoredHistory struct {
	Commits     []Commit
	CoveredFrom time.Time
	SyncedAt    time.Time
}
