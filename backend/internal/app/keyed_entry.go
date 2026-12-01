package app

// keyedEntry is the slot of one key in a keyedMutex.
type keyedEntry struct {
	slot  chan struct{}
	users int // holders and waiters; the entry is dropped at zero
}
