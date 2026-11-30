package domain

import "time"

// LongestStreakHighlight is the longest run of consecutive UTC days with a commit.
type LongestStreakHighlight struct {
	Days  int       `json:"days"`
	Start time.Time `json:"start"`
	End   time.Time `json:"end"`
}

func (LongestStreakHighlight) HighlightKind() HighlightKind { return HighlightKindLongestStreak }
