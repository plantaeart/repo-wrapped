package github

import (
	"context"
	"sync"
	"sync/atomic"

	"repowrapped/internal/constants"
)

// fanOut runs fn(ctx, 0..n-1) as a queue of tasks that idle workers pull in order (newest window first), so a
// slow task never holds the others back. The pacer bounds how many run at once and adapts that number. The
// first error cancels the context the others run under and is the one returned; a cancelled parent context is
// returned when no task failed. Every worker has returned when it does.
func fanOut(parent context.Context, p *pacer, n int, fn func(ctx context.Context, i int) error) error {
	ctx, cancel := context.WithCancel(parent)
	defer cancel()
	var (
		wg    sync.WaitGroup
		once  sync.Once
		first error
		next  atomic.Int64
	)
	for range min(constants.GitHubMaxConcurrency, n) {
		wg.Go(func() {
			for {
				if p.acquire(ctx) != nil {
					return
				}
				i := int(next.Add(1)) - 1 // taken once the slot is ours, so the slots serve the newest tasks first
				if i >= n {
					p.release()
					return
				}
				if err := fn(ctx, i); err != nil {
					once.Do(func() { first = err; cancel() }) // cancelled before the slot opens for another task
				}
				p.release()
			}
		})
	}
	wg.Wait()
	if first != nil {
		return first
	}
	return parent.Err()
}
