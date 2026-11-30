package domain

import "time"

// BusiestDayHighlight is the UTC day with the most commits.
type BusiestDayHighlight struct {
	Date    time.Time `json:"date"`
	Commits int       `json:"commits"`
}

func (BusiestDayHighlight) HighlightKind() HighlightKind { return HighlightKindBusiestDay }
