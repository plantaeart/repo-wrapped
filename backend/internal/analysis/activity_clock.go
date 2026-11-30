package analysis

import (
	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
)

// ActivityClock counts commits per UTC hour and classifies the peak hour.
type ActivityClock struct{}

func (ActivityClock) Kind() domain.HighlightKind { return domain.HighlightKindActivityClock }

func (ActivityClock) Compute(in Input) (domain.Highlight, error) {
	if len(in.Commits) == 0 {
		return domain.Highlight{}, domain.ErrNotEnoughData
	}
	p := domain.ActivityClockHighlight{Hours: make([]int, constants.HoursPerDay)}
	for _, c := range in.Commits {
		p.Hours[c.CommittedAt.UTC().Hour()]++
	}
	for h, n := range p.Hours {
		if n > p.Hours[p.PeakHour] {
			p.PeakHour = h
		}
	}
	switch {
	case p.PeakHour >= constants.EarlyBirdFirstHour && p.PeakHour <= constants.EarlyBirdLastHour:
		p.Chronotype = domain.ChronotypeEarlyBird
	case p.PeakHour > constants.EarlyBirdLastHour && p.PeakHour <= constants.DayWalkerLastHour:
		p.Chronotype = domain.ChronotypeDayWalker
	default:
		p.Chronotype = domain.ChronotypeNightOwl
	}
	return domain.Highlight{Kind: p.HighlightKind(), Payload: p}, nil
}
