package domain

// CommitHistory is the newest commits, capped; Truncated says older ones were left out.
type CommitHistory struct {
	Commits   []Commit
	Truncated bool
}
