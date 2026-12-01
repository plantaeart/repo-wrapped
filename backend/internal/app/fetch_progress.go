package app

import (
	"sync"

	"repowrapped/internal/port"
)

// fetchProgress reports the provider reads of one stage as a single running count: each next() starts a read
// whose count continues after the previous one's final count and whose total is added to the previous total,
// so a stage that reads twice never shows its count decrease or its total shrink.
type fetchProgress struct {
	report func(count, total int)

	mu                   sync.Mutex
	baseCount, baseTotal int // sum of the finished reads
	count, total         int // the current read
}

// next starts a new read of at most limit items.
func (f *fetchProgress) next(limit int) port.FetchOptions {
	f.mu.Lock()
	f.baseCount, f.baseTotal, f.count, f.total = f.baseCount+f.count, f.baseTotal+f.total, 0, 0
	f.mu.Unlock()
	return port.FetchOptions{
		Limit:   limit,
		OnTotal: func(n int) { f.update(func() { f.total = n }) },
		OnPage:  func(n int) { f.update(func() { f.count = n }) },
	}
}

func (f *fetchProgress) update(set func()) {
	f.mu.Lock()
	defer f.mu.Unlock()
	set()
	f.report(f.baseCount+f.count, f.baseTotal+max(f.total, f.count)) // under the lock, so reports keep their order
}
