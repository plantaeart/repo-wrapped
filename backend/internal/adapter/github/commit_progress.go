package github

import "sync"

// commitProgress merges the page counts of concurrent windows into one running total that only grows
// and never passes total (zero: unknown, uncapped).
type commitProgress struct {
	mu      sync.Mutex
	onPage  func(fetched int)
	total   int
	fetched int
}

func (c *commitProgress) add(delta int) {
	if c.onPage == nil {
		return
	}
	c.mu.Lock()
	defer c.mu.Unlock()
	c.fetched += delta
	reported := c.fetched
	if c.total > 0 {
		reported = min(reported, c.total)
	}
	c.onPage(reported)
}
