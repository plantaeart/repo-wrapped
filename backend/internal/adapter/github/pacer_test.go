package github

import (
	"context"
	"errors"
	"runtime"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"repowrapped/internal/constants"
)

// testClock is a clock that only moves when something waits, so a pause ends without real time passing.
type testClock struct {
	mu sync.Mutex
	t  time.Time
}

func (c *testClock) now() time.Time {
	c.mu.Lock()
	defer c.mu.Unlock()
	return c.t
}

func (c *testClock) advance(d time.Duration) {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.t = c.t.Add(d)
}

func (c *testClock) sleep(ctx context.Context, d time.Duration) error {
	c.advance(d)
	return ctx.Err()
}

// raise lifts a to n when n is higher.
func raise(a *atomic.Int32, n int32) {
	for {
		old := a.Load()
		if n <= old || a.CompareAndSwap(old, n) {
			return
		}
	}
}

func newTestPacer() (*pacer, *testClock) {
	clock := &testClock{t: time.Date(2030, 1, 1, 0, 0, 0, 0, time.UTC)}
	p := newPacer()
	p.now, p.sleep = clock.now, clock.sleep
	return p, clock
}

func (p *pacer) concurrency() int {
	p.mu.Lock()
	defer p.mu.Unlock()
	return p.limit
}

func TestPacer(t *testing.T) {
	t.Run("T-RW-GO-341 the concurrency rises by one per run of successes, halves once per incident and keeps a floor", func(t *testing.T) {
		p, clock := newTestPacer()
		run := func() {
			for range constants.GitHubRampSuccesses {
				p.succeeded()
			}
		}
		if p.concurrency() != constants.GitHubStartConcurrency {
			t.Fatalf("starts at %d", p.concurrency())
		}
		for range constants.GitHubRampSuccesses - 1 {
			p.succeeded()
		}
		if p.concurrency() != constants.GitHubStartConcurrency {
			t.Fatalf("grew before a full run: %d", p.concurrency())
		}
		p.succeeded()
		if p.concurrency() != constants.GitHubStartConcurrency+1 {
			t.Fatalf("after one run: %d", p.concurrency())
		}
		for range constants.GitHubMaxConcurrency * constants.GitHubRampSuccesses {
			p.succeeded()
		}
		if p.concurrency() != constants.GitHubMaxConcurrency {
			t.Fatalf("not capped at the maximum: %d", p.concurrency())
		}

		p.failed(0)
		p.failed(0) // same incident
		if p.concurrency() != constants.GitHubMaxConcurrency/2 {
			t.Fatalf("a burst of failures: %d", p.concurrency())
		}
		clock.advance(constants.GitHubBackoffCooldown)
		p.failed(0)
		if p.concurrency() != constants.GitHubMaxConcurrency/4 {
			t.Fatalf("a later failure: %d", p.concurrency())
		}

		clock.advance(constants.GitHubBackoffCooldown)
		for range constants.GitHubRampSuccesses - 1 {
			p.succeeded()
		}
		p.failed(0) // a failure restarts the run
		clock.advance(constants.GitHubBackoffCooldown)
		before := p.concurrency()
		p.succeeded()
		if p.concurrency() != before {
			t.Fatalf("the run survived a failure: %d -> %d", before, p.concurrency())
		}
		for range 2 * constants.GitHubMaxConcurrency {
			clock.advance(constants.GitHubBackoffCooldown)
			p.failed(0)
		}
		if p.concurrency() != constants.GitHubMinConcurrency {
			t.Fatalf("floor: %d", p.concurrency())
		}
		run()
		if p.concurrency() != constants.GitHubMinConcurrency+1 {
			t.Fatalf("recovery: %d", p.concurrency())
		}
	})

	t.Run("T-RW-GO-342 a Retry-After holds every waiting request until it ends, capped, never shortened", func(t *testing.T) {
		p, clock := newTestPacer()
		start := clock.now()
		p.failed(30 * time.Second)
		p.failed(time.Second) // a shorter pause never shortens the one in force
		var wg sync.WaitGroup
		var mu sync.Mutex
		var early int
		for range 20 {
			wg.Go(func() {
				if err := p.wait(context.Background()); err != nil {
					t.Error(err)
				}
				if clock.now().Before(start.Add(30 * time.Second)) {
					mu.Lock()
					early++
					mu.Unlock()
				}
			})
		}
		wg.Wait()
		if early != 0 {
			t.Errorf("%d workers went on before the pause ended", early)
		}

		p, clock = newTestPacer()
		start = clock.now()
		p.failed(24 * time.Hour)
		if err := p.wait(context.Background()); err != nil || clock.now().Sub(start) != constants.GitHubMaxRetryAfter {
			t.Errorf("capped pause: waited %v err=%v", clock.now().Sub(start), err)
		}

		p, _ = newTestPacer()
		p.failed(time.Hour)
		ctx, cancel := context.WithCancel(context.Background())
		cancel()
		if err := p.wait(ctx); !errors.Is(err, context.Canceled) {
			t.Errorf("cancelled wait: %v", err)
		}
	})

	t.Run("T-RW-GO-345 the first failing task cancels the others and no worker outlives the call", func(t *testing.T) {
		baseline := runtime.NumGoroutine()
		p, _ := newTestPacer()
		boom := errors.New("boom")
		var running, started atomic.Int32
		err := fanOut(context.Background(), p, 100, func(ctx context.Context, i int) error {
			started.Add(1)
			running.Add(1)
			defer running.Add(-1)
			if i == 0 {
				return boom
			}
			<-ctx.Done() // blocks until the failure cancels it
			return ctx.Err()
		})
		if !errors.Is(err, boom) || running.Load() != 0 {
			t.Fatalf("err=%v running=%d", err, running.Load())
		}
		if n := int(started.Load()); n > constants.GitHubStartConcurrency {
			t.Errorf("%d tasks started, %d slots", n, constants.GitHubStartConcurrency)
		}
		deadline := time.Now().Add(5 * time.Second)
		for runtime.NumGoroutine() > baseline && time.Now().Before(deadline) {
			time.Sleep(time.Millisecond)
		}
		if n := runtime.NumGoroutine(); n > baseline {
			t.Errorf("%d goroutines left over (%d before)", n-baseline, baseline)
		}

		ctx, cancel := context.WithCancel(context.Background())
		cancel()
		if err := fanOut(ctx, p, 3, func(context.Context, int) error { return nil }); !errors.Is(err, context.Canceled) {
			t.Errorf("cancelled parent: %v", err)
		}
	})

	t.Run("T-RW-GO-347 the pool never runs more than the maximum at once, however many requests succeed", func(t *testing.T) {
		p, _ := newTestPacer()
		var running, peak atomic.Int32
		err := fanOut(context.Background(), p, 400, func(context.Context, int) error {
			n := running.Add(1)
			raise(&peak, n)
			p.succeeded() // the ramp-up is driven by the tasks themselves
			time.Sleep(100 * time.Microsecond)
			running.Add(-1)
			return nil
		})
		if err != nil || peak.Load() > constants.GitHubMaxConcurrency {
			t.Fatalf("err=%v peak=%d", err, peak.Load())
		}
		if p.concurrency() != constants.GitHubMaxConcurrency {
			t.Errorf("the pool did not ramp up: %d", p.concurrency())
		}
	})
}
