package testdoubles

import (
	"sync"

	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

// MapResultCache is a ResultCache that never expires.
type MapResultCache struct {
	mu      sync.Mutex
	entries map[string]domain.Wrapped
}

var _ port.ResultCache = (*MapResultCache)(nil)

func NewMapResultCache() *MapResultCache {
	return &MapResultCache{entries: map[string]domain.Wrapped{}}
}

func (c *MapResultCache) Get(key string) (domain.Wrapped, bool) {
	c.mu.Lock()
	defer c.mu.Unlock()
	w, ok := c.entries[key]
	return w, ok
}

func (c *MapResultCache) Put(key string, wrapped domain.Wrapped) {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.entries[key] = wrapped
}
