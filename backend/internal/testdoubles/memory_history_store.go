package testdoubles

import (
	"context"
	"slices"
	"sync"
	"time"

	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

// MemoryHistoryStore is a HistoryStore in memory that counts its calls.
type MemoryHistoryStore struct {
	mu      sync.Mutex
	entries map[string]domain.StoredHistory
	loads   int
	writes  int
}

var _ port.HistoryStore = (*MemoryHistoryStore)(nil)

func NewMemoryHistoryStore() *MemoryHistoryStore {
	return &MemoryHistoryStore{entries: map[string]domain.StoredHistory{}}
}

// Calls is how many times the store was read and written (Save or Append).
func (s *MemoryHistoryStore) Calls() (loads, writes int) {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.loads, s.writes
}

func (s *MemoryHistoryStore) Load(_ context.Context, key string) (domain.StoredHistory, bool, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.loads++
	h, ok := s.entries[key]
	h.Commits = slices.Clone(h.Commits)
	return h, ok, nil
}

func (s *MemoryHistoryStore) Save(_ context.Context, key string, history domain.StoredHistory) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.writes++
	history.Commits = slices.Clone(history.Commits)
	s.entries[key] = history
	return nil
}

func (s *MemoryHistoryStore) Append(_ context.Context, key string, commits []domain.Commit, coveredFrom, syncedAt time.Time) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.writes++
	h := s.entries[key]
	for _, c := range commits {
		if !slices.ContainsFunc(h.Commits, func(known domain.Commit) bool { return known.SHA == c.SHA }) {
			h.Commits = append(h.Commits, c)
		}
	}
	slices.SortStableFunc(h.Commits, func(a, b domain.Commit) int { return b.CommittedAt.Compare(a.CommittedAt) })
	h.CoveredFrom, h.SyncedAt = coveredFrom, syncedAt
	s.entries[key] = h
	return nil
}
