package app

import (
	"context"
	"slices"
	"time"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

// commitSource decides where a job's commits come from: the provider directly, or the local history store
// kept in sync with it. Only requests without their own token use the store, because the history it holds is
// public and a token may unlock private data that must never be written to or served from it.
type commitSource struct {
	store port.HistoryStore
	now   func() time.Time
	locks keyedMutex
}

// commits returns the commits for filter's period. options builds fresh progress-reporting fetch options
// for each provider read, capped at the given limit.
func (s *commitSource) commits(ctx context.Context, w jobWork, filter domain.Filter, options func(limit int) port.FetchOptions) (domain.CommitHistory, error) {
	if w.Creds.Token != "" {
		opts := options(constants.MaxCommits)
		opts.Since, opts.Until = filter.From, filter.Until
		return w.Provider.Commits(ctx, w.Ref, w.Creds, opts)
	}

	key := w.Ref.Key()
	unlock, err := s.locks.lock(ctx, key) // a second job on the repository waits, then reads what the first one synced
	if err != nil {
		return domain.CommitHistory{}, err
	}
	defer unlock()

	stored, found, err := s.store.Load(ctx, key)
	if err != nil {
		return domain.CommitHistory{}, err
	}
	if !found || len(stored.Commits) == 0 {
		stored, err = s.fetchFrom(ctx, w, filter.From, options)
	} else {
		stored, err = s.catchUp(ctx, w, stored, filter.From, options)
	}
	if err != nil {
		return domain.CommitHistory{}, err
	}
	return domain.CommitHistory{Commits: stored.Commits, Truncated: !covers(stored, filter.From)}, nil
}

// fetchFrom reads the commits from the given instant (the whole history when zero) up to now and stores them
// in place of any older copy.
func (s *commitSource) fetchFrom(ctx context.Context, w jobWork, from time.Time, options func(limit int) port.FetchOptions) (domain.StoredHistory, error) {
	opts := options(constants.MaxCommits)
	opts.Since = from
	history, err := w.Provider.Commits(ctx, w.Ref, w.Creds, opts)
	if err != nil {
		return domain.StoredHistory{}, err
	}
	stored := domain.StoredHistory{Commits: history.Commits, CoveredFrom: coveredFrom(history, from), SyncedAt: s.now()}
	return stored, s.store.Save(ctx, w.Ref.Key(), stored)
}

// catchUp reads the commits since the newest stored one and appends the new ones. When the provider no longer
// returns that commit the history was rewritten, so the stored copy is dropped and read again from `from`.
// Then it extends the history back to `from` when the stored coverage starts later.
func (s *commitSource) catchUp(ctx context.Context, w jobWork, stored domain.StoredHistory, from time.Time, options func(limit int) port.FetchOptions) (domain.StoredHistory, error) {
	newest := stored.Commits[0]
	opts := options(constants.MaxCommits)
	opts.Since = newest.CommittedAt // inclusive, so commits sharing that instant are not missed
	fresh, err := w.Provider.Commits(ctx, w.Ref, w.Creds, opts)
	if err != nil {
		return domain.StoredHistory{}, err
	}
	if !slices.ContainsFunc(fresh.Commits, func(c domain.Commit) bool { return c.SHA == newest.SHA }) {
		return s.fetchFrom(ctx, w, from, options)
	}
	// Everything stored is at or before newest, so only the commits at that instant can be known already.
	known := map[string]bool{}
	for _, c := range stored.Commits {
		if !c.CommittedAt.Equal(newest.CommittedAt) {
			break
		}
		known[c.SHA] = true
	}
	added := slices.DeleteFunc(slices.Clone(fresh.Commits), func(c domain.Commit) bool { return known[c.SHA] })
	stored.SyncedAt = s.now()
	if err := s.store.Append(ctx, w.Ref.Key(), added, stored.CoveredFrom, stored.SyncedAt); err != nil {
		return domain.StoredHistory{}, err
	}
	stored.Commits = append(added, stored.Commits...)
	return s.extend(ctx, w, stored, from, options)
}

// extend reads the range between `from` and the stored coverage when the request needs older commits, as many
// as the cap leaves room for, and stores it. With no room left the history is returned as it is.
func (s *commitSource) extend(ctx context.Context, w jobWork, stored domain.StoredHistory, from time.Time, options func(limit int) port.FetchOptions) (domain.StoredHistory, error) {
	room := constants.MaxCommits - len(stored.Commits)
	if covers(stored, from) || room <= 0 {
		return stored, nil
	}
	opts := options(room)
	opts.Since, opts.Until = from, stored.CoveredFrom
	older, err := w.Provider.Commits(ctx, w.Ref, w.Creds, opts)
	if err != nil {
		return domain.StoredHistory{}, err
	}
	// The coverage starts just after the oldest stored commit, so that instant's commits are read again.
	known := map[string]bool{}
	for _, c := range stored.Commits {
		known[c.SHA] = true
	}
	added := slices.DeleteFunc(slices.Clone(older.Commits), func(c domain.Commit) bool { return known[c.SHA] })
	stored.CoveredFrom, stored.SyncedAt = coveredFrom(older, from), s.now()
	if err := s.store.Append(ctx, w.Ref.Key(), added, stored.CoveredFrom, stored.SyncedAt); err != nil {
		return domain.StoredHistory{}, err
	}
	stored.Commits = append(stored.Commits, added...)
	return stored, nil
}

// coveredFrom is the coverage of a read that started at `from`: that instant, or just after the oldest commit
// when the cap cut the read (commits sharing the oldest instant may be missing).
func coveredFrom(h domain.CommitHistory, from time.Time) time.Time {
	if h.Truncated && len(h.Commits) > 0 {
		return h.Commits[len(h.Commits)-1].CommittedAt.Add(time.Nanosecond)
	}
	return from
}

// covers reports whether the stored coverage reaches back to from (zero from: the first commit).
func covers(h domain.StoredHistory, from time.Time) bool {
	return h.CoveredFrom.IsZero() || !from.IsZero() && !from.Before(h.CoveredFrom)
}
