package domain

import "time"

// OverviewHighlight is the opening slide: totals of the repository, or of one contributor.
type OverviewHighlight struct {
	Commits       int       `json:"commits"`
	Additions     int       `json:"additions"`
	Deletions     int       `json:"deletions"`
	Contributors  int       `json:"contributors"`
	FirstCommitAt time.Time `json:"firstCommitAt"`
	AgeDays       int       `json:"ageDays"`
	SharePercent  float64   `json:"sharePercent"`
}

func (OverviewHighlight) HighlightKind() HighlightKind { return HighlightKindOverview }
