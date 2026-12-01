package port

import (
	"context"
	"time"

	"repowrapped/internal/domain"
)

// HistoryStore keeps the commit history of public repositories between runs, keyed by RepoRef.Key().
type HistoryStore interface {
	// Load returns the stored history, newest commit first; false when the repository was never saved.
	Load(ctx context.Context, key string) (domain.StoredHistory, bool, error)
	// Save replaces the whole stored history in one step.
	Save(ctx context.Context, key string, history domain.StoredHistory) error
	// Append adds the commits not stored yet (known ones are ignored, older or newer than the stored ones) and
	// sets CoveredFrom and SyncedAt, in one step.
	Append(ctx context.Context, key string, commits []domain.Commit, coveredFrom, syncedAt time.Time) error
}
