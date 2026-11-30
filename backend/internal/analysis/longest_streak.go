package analysis

import (
	"slices"
	"time"

	"repowrapped/internal/domain"
)

// LongestStreak finds the longest run of consecutive UTC days with a commit.
type LongestStreak struct{}

func (LongestStreak) Kind() domain.HighlightKind { return domain.HighlightKindLongestStreak }

func (LongestStreak) Compute(in Input) (domain.Highlight, error) {
	if len(in.Commits) == 0 {
		return domain.Highlight{}, domain.ErrNotEnoughData
	}
	days := make([]time.Time, len(in.Commits))
	for i, c := range in.Commits {
		days[i] = utcDay(c.CommittedAt)
	}
	slices.SortFunc(days, time.Time.Compare)
	days = slices.CompactFunc(days, time.Time.Equal)

	best := domain.LongestStreakHighlight{Days: 1, Start: days[0], End: days[0]}
	run := best
	for _, d := range days[1:] {
		if d.Equal(run.End.AddDate(0, 0, 1)) {
			run.Days++
			run.End = d
		} else {
			run = domain.LongestStreakHighlight{Days: 1, Start: d, End: d}
		}
		if run.Days > best.Days {
			best = run
		}
	}
	return domain.Highlight{Kind: best.HighlightKind(), Payload: best}, nil
}
