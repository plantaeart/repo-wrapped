package memory

import (
	"sync"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

// ResultCache is the in-memory port.ResultCache. Expiry is checked on Get and purged on Put.
type ResultCache struct {
	mu      sync.Mutex
	clock   port.Clock
	entries map[string]cachedResult
}

var _ port.ResultCache = (*ResultCache)(nil)

func NewResultCache(clock port.Clock) *ResultCache {
	return &ResultCache{clock: clock, entries: map[string]cachedResult{}}
}

func (c *ResultCache) Get(key string) (domain.Wrapped, bool) {
	c.mu.Lock()
	defer c.mu.Unlock()
	e, ok := c.entries[key]
	if !ok || c.expired(e) {
		return domain.Wrapped{}, false
	}
	return e.wrapped, true
}

func (c *ResultCache) Put(key string, wrapped domain.Wrapped) {
	c.mu.Lock()
	defer c.mu.Unlock()
	for k, e := range c.entries {
		if c.expired(e) {
			delete(c.entries, k)
		}
	}
	c.entries[key] = cachedResult{wrapped: wrapped, storedAt: c.clock.Now()}
}

func (c *ResultCache) expired(e cachedResult) bool {
	return c.clock.Now().Sub(e.storedAt) > constants.ResultCacheTTL
}
