package app

import (
	"sync"
	"time"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
)

// progressThrottle thins the progress events of concurrent workers: the first event, a stage or total change,
// the one reaching the total, and at most one per interval otherwise.
type progressThrottle struct {
	mu      sync.Mutex
	now     func() time.Time
	started bool
	last    time.Time
	stage   domain.JobStage
	total   int
}

func (t *progressThrottle) allow(stage domain.JobStage, count, total int) bool {
	t.mu.Lock()
	defer t.mu.Unlock()
	now := t.now()
	changed := !t.started || stage != t.stage || total != t.total
	done := total > 0 && count >= total
	if !changed && !done && now.Sub(t.last) < constants.ProgressInterval {
		return false
	}
	t.started, t.last, t.stage, t.total = true, now, stage, total
	return true
}
