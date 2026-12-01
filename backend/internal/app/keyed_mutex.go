package app

import (
	"context"
	"sync"
)

// keyedMutex is one mutex per key whose waiters give up when their context ends. The zero value is ready.
type keyedMutex struct {
	mu      sync.Mutex
	entries map[string]*keyedEntry
}

// lock waits for key and returns its unlock, or the context error when ctx ends first.
func (m *keyedMutex) lock(ctx context.Context, key string) (unlock func(), err error) {
	m.mu.Lock()
	if m.entries == nil {
		m.entries = map[string]*keyedEntry{}
	}
	e := m.entries[key]
	if e == nil {
		e = &keyedEntry{slot: make(chan struct{}, 1)}
		m.entries[key] = e
	}
	e.users++
	m.mu.Unlock()

	forget := func() {
		m.mu.Lock()
		defer m.mu.Unlock()
		if e.users--; e.users == 0 {
			delete(m.entries, key)
		}
	}
	select {
	case e.slot <- struct{}{}:
		return func() { <-e.slot; forget() }, nil
	case <-ctx.Done():
		forget()
		return nil, ctx.Err()
	}
}
