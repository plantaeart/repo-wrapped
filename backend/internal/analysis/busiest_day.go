package analysis

import (
	"time"

	"repowrapped/internal/domain"
)

// BusiestDay finds the UTC day with the most commits.
type BusiestDay struct{}

func (BusiestDay) Kind() domain.HighlightKind { return domain.HighlightKindBusiestDay }

func (BusiestDay) Compute(in Input) (domain.Highlight, error) {
	if len(in.Commits) == 0 {
		return domain.Highlight{}, domain.ErrNotEnoughData
	}
	perDay := map[time.Time]int{}
	for _, c := range in.Commits {
		perDay[utcDay(c.CommittedAt)]++
	}
	var best domain.BusiestDayHighlight
	for d, n := range perDay {
		if n > best.Commits || n == best.Commits && d.Before(best.Date) {
			best = domain.BusiestDayHighlight{Date: d, Commits: n}
		}
	}
	return domain.Highlight{Kind: best.HighlightKind(), Payload: best}, nil
}
