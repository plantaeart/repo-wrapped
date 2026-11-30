package domain

import (
	"encoding/json"
	"fmt"
)

// HighlightKind names a highlight; the declaration order is the story order.
type HighlightKind string

const (
	HighlightKindOverview        HighlightKind = "overview"
	HighlightKindTopContributors HighlightKind = "top_contributors"
	HighlightKindBusiestDay      HighlightKind = "busiest_day"
	HighlightKindLongestStreak   HighlightKind = "longest_streak"
	HighlightKindActivityClock   HighlightKind = "activity_clock"
	HighlightKindBiggestCommit   HighlightKind = "biggest_commit"
	HighlightKindPullRequests    HighlightKind = "pull_requests"
	HighlightKindLanguages       HighlightKind = "languages"
)

// HighlightKindValues lists every HighlightKind in story order.
func HighlightKindValues() []HighlightKind {
	return []HighlightKind{
		HighlightKindOverview, HighlightKindTopContributors, HighlightKindBusiestDay, HighlightKindLongestStreak,
		HighlightKindActivityClock, HighlightKindBiggestCommit, HighlightKindPullRequests, HighlightKindLanguages,
	}
}

// ParseHighlightKind returns the HighlightKind spelled exactly s, or ErrUnknownHighlightKind.
func ParseHighlightKind(s string) (HighlightKind, error) {
	for _, k := range HighlightKindValues() {
		if string(k) == s {
			return k, nil
		}
	}
	return "", fmt.Errorf("%w: %q", ErrUnknownHighlightKind, s)
}

// UnmarshalJSON applies ParseHighlightKind to the decoded string.
func (k *HighlightKind) UnmarshalJSON(data []byte) error {
	var s string
	if err := json.Unmarshal(data, &s); err != nil {
		return err
	}
	parsed, err := ParseHighlightKind(s)
	if err != nil {
		return err
	}
	*k = parsed
	return nil
}
