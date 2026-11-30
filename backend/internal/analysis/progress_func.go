package analysis

import "repowrapped/internal/domain"

// ProgressFunc is told the kind of each strategy that finished.
type ProgressFunc func(kind domain.HighlightKind)
