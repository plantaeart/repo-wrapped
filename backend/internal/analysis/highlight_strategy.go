package analysis

import "repowrapped/internal/domain"

// HighlightStrategy computes one highlight. Determinism rules for every implementation:
//   - all dates and hours are UTC;
//   - ties are broken by the earliest date or commit;
//   - no map iteration order leaks into a result (sort before returning).
//
// AllCommits (unfiltered) serves ranking and share; every other strategy reads Commits (filtered).
// Not enough data is domain.ErrNotEnoughData.
type HighlightStrategy interface {
	Kind() domain.HighlightKind
	Compute(in Input) (domain.Highlight, error)
}
