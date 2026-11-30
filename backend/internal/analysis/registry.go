package analysis

import (
	"errors"
	"fmt"
	"slices"

	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

// Registry runs strategies in HighlightKind order and assembles the Wrapped.
type Registry struct {
	clock      port.Clock
	strategies []HighlightStrategy
}

func NewRegistry(clock port.Clock, strategies ...HighlightStrategy) *Registry {
	order := domain.HighlightKindValues()
	sorted := slices.SortedStableFunc(slices.Values(strategies), func(a, b HighlightStrategy) int {
		return slices.Index(order, a.Kind()) - slices.Index(order, b.Kind())
	})
	return &Registry{clock: clock, strategies: sorted}
}

// Run applies the filter, runs every strategy and reports each finished kind to progress (may be nil).
func (r *Registry) Run(in Input, progress ProgressFunc) (domain.Wrapped, error) {
	in, err := applyFilter(in)
	if err != nil {
		return domain.Wrapped{}, err
	}
	in.Now = r.clock.Now()

	var highlights []domain.Highlight
	for _, s := range r.strategies {
		h, err := s.Compute(in)
		switch {
		case errors.Is(err, domain.ErrNotEnoughData):
		case err != nil:
			return domain.Wrapped{}, fmt.Errorf("highlight %s: %w", s.Kind(), err)
		default:
			highlights = append(highlights, h)
		}
		if progress != nil {
			progress(s.Kind())
		}
	}
	if len(highlights) == 0 {
		return domain.Wrapped{}, domain.ErrNotEnoughData
	}
	return domain.Wrapped{
		Repo:        in.Repo,
		Filter:      in.Filter,
		GeneratedAt: in.Now,
		Partial:     in.Truncated,
		Highlights:  highlights,
	}, nil
}
