package port

import "time"

// FetchOptions bounds a paged read. OnTotal (optional) is called once, as soon as the expected item count is
// known and already capped by Limit; OnPage reports the cumulative count after each page and never exceeds it.
// Zero Since/Until leave the period open; items in [Since, Until) are wanted (Until is exclusive).
type FetchOptions struct {
	Limit        int
	OnPage       func(fetched int)
	OnTotal      func(total int)
	Since, Until time.Time
}
