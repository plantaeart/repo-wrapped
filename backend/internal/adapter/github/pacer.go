package github

import (
	"context"
	"sync"
	"time"

	"repowrapped/internal/constants"
)

// halve is the factor the concurrency shrinks by after a failure.
const halve = 2

// pacer is the shared throttle of a provider's GitHub traffic. It bounds how many tasks (a window of commits)
// run at once and adapts that number AIMD-style: +1 after a run of successful requests, halved on a transient
// failure or a rate limit. It also holds the pause gate: after a Retry-After every request waits that long.
type pacer struct {
	now   func() time.Time
	sleep func(ctx context.Context, d time.Duration) error

	mu          sync.Mutex
	limit       int
	running     int
	streak      int
	pausedUntil time.Time
	lastCut     time.Time
	changed     chan struct{} // closed, then replaced, whenever a slot may have opened
}

func newPacer() *pacer {
	return &pacer{now: time.Now, sleep: sleepContext, limit: constants.GitHubStartConcurrency, changed: make(chan struct{})}
}

// wait returns once no pause is in force, or the context's error.
func (p *pacer) wait(ctx context.Context) error {
	for {
		p.mu.Lock()
		d := p.pausedUntil.Sub(p.now())
		p.mu.Unlock()
		if d <= 0 {
			return ctx.Err()
		}
		if err := p.sleep(ctx, d); err != nil {
			return err
		}
	}
}

// acquire takes one of the limit's slots, waiting for one to open; release gives it back.
func (p *pacer) acquire(ctx context.Context) error {
	for {
		if err := ctx.Err(); err != nil {
			return err
		}
		p.mu.Lock()
		if p.running < p.limit {
			p.running++
			p.mu.Unlock()
			return nil
		}
		changed := p.changed
		p.mu.Unlock()
		select {
		case <-changed:
		case <-ctx.Done():
			return ctx.Err()
		}
	}
}

func (p *pacer) release() {
	p.mu.Lock()
	defer p.mu.Unlock()
	p.running--
	p.wakeLocked()
}

// succeeded counts a finished request; a full run of them lets one more task run at once.
func (p *pacer) succeeded() {
	p.mu.Lock()
	defer p.mu.Unlock()
	p.streak++
	if p.streak >= constants.GitHubRampSuccesses && p.limit < constants.GitHubMaxConcurrency {
		p.limit++
		p.streak = 0
		p.wakeLocked()
	}
}

// failed records a transient failure or a rate limit: the concurrency halves (once per cooldown, so a burst of
// failures from one incident counts once) and, with a retryAfter, every request pauses that long (capped).
func (p *pacer) failed(retryAfter time.Duration) {
	p.mu.Lock()
	defer p.mu.Unlock()
	now := p.now()
	if retryAfter > 0 {
		p.pausedUntil = later(p.pausedUntil, now.Add(min(retryAfter, constants.GitHubMaxRetryAfter)))
	}
	p.streak = 0
	if now.Sub(p.lastCut) >= constants.GitHubBackoffCooldown {
		p.limit = max(p.limit/halve, constants.GitHubMinConcurrency)
		p.lastCut = now
	}
}

func (p *pacer) wakeLocked() {
	close(p.changed)
	p.changed = make(chan struct{})
}

func later(a, b time.Time) time.Time {
	if b.After(a) {
		return b
	}
	return a
}
