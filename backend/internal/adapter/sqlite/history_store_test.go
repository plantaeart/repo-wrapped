package sqlite_test

import (
	"context"
	"database/sql"
	"fmt"
	"os"
	"path/filepath"
	"sync"
	"testing"
	"time"

	"repowrapped/internal/adapter/sqlite"
	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
)

const key = "github/o/r"

func epoch() time.Time { return time.Date(2026, 1, 1, 9, 0, 0, 0, time.UTC) }

// commits returns n commits numbered from..from+n-1, the higher the newer, newest first.
func commits(from, n int) []domain.Commit {
	out := make([]domain.Commit, 0, n)
	for i := from + n - 1; i >= from; i-- {
		out = append(out, domain.Commit{
			SHA: fmt.Sprintf("sha%03d", i), Headline: fmt.Sprintf("commit %d", i), AuthorID: "id", AuthorLogin: "ann", AuthorName: "Ann",
			CommittedAt: epoch().Add(time.Duration(i) * time.Hour), Additions: i, Deletions: i * 2,
		})
	}
	return out
}

func open(ctx context.Context, t *testing.T, dir string) *sqlite.HistoryStore {
	t.Helper()
	s, err := sqlite.Open(ctx, dir)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = s.Close() })
	return s
}

func load(ctx context.Context, t *testing.T, s *sqlite.HistoryStore) domain.StoredHistory {
	t.Helper()
	h, found, err := s.Load(ctx, key)
	if err != nil || !found {
		t.Fatalf("found %v, err %v", found, err)
	}
	return h
}

func TestHistoryStore(t *testing.T) {
	ctx := context.Background()

	t.Run("T-RW-GO-310 keeps the history across a reopen, newest first, with every field and the coverage", func(t *testing.T) {
		dir := t.TempDir()
		s := open(ctx, t, dir)
		saved := domain.StoredHistory{Commits: commits(0, 5), CoveredFrom: epoch().Add(time.Nanosecond), SyncedAt: epoch().Add(time.Minute)}
		if err := s.Save(ctx, "github/o/complete", domain.StoredHistory{Commits: commits(0, 1), SyncedAt: epoch()}); err != nil {
			t.Fatal(err)
		}
		if err := s.Save(ctx, key, saved); err != nil {
			t.Fatal(err)
		}
		if err := s.Close(); err != nil {
			t.Fatal(err)
		}

		reopened := open(ctx, t, dir)
		got := load(ctx, t, reopened)
		if other, _, _ := reopened.Load(ctx, "github/o/complete"); !other.CoveredFrom.IsZero() {
			t.Fatalf("a complete history came back covered from %v", other.CoveredFrom)
		}
		if !got.CoveredFrom.Equal(saved.CoveredFrom) || !got.SyncedAt.Equal(saved.SyncedAt) || len(got.Commits) != 5 {
			t.Fatalf("got %+v", got)
		}
		for i, c := range got.Commits {
			want := saved.Commits[i]
			if c.SHA != want.SHA || c.Headline != want.Headline || c.AuthorID != want.AuthorID || c.AuthorLogin != want.AuthorLogin ||
				c.AuthorName != want.AuthorName || !c.CommittedAt.Equal(want.CommittedAt) || c.Additions != want.Additions || c.Deletions != want.Deletions {
				t.Errorf("commit %d: got %+v, want %+v", i, c, want)
			}
		}
	})

	t.Run("T-RW-GO-311 an unknown repository is not found, a saved empty one is found without commits", func(t *testing.T) {
		s := open(ctx, t, t.TempDir())
		if _, found, err := s.Load(ctx, key); found || err != nil {
			t.Fatalf("found %v, err %v", found, err)
		}
		if err := s.Save(ctx, key, domain.StoredHistory{SyncedAt: epoch()}); err != nil {
			t.Fatal(err)
		}
		if got := load(ctx, t, s); len(got.Commits) != 0 {
			t.Fatalf("got %+v", got)
		}
	})

	t.Run("T-RW-GO-312 Append is idempotent and orders the union newest first", func(t *testing.T) {
		s := open(ctx, t, t.TempDir())
		if err := s.Save(ctx, key, domain.StoredHistory{Commits: commits(0, 3), CoveredFrom: epoch(), SyncedAt: epoch()}); err != nil {
			t.Fatal(err)
		}
		later := epoch().Add(time.Hour)
		for range 2 {
			if err := s.Append(ctx, key, commits(2, 3), epoch(), later); err != nil { // sha002 is already stored
				t.Fatal(err)
			}
		}
		got := load(ctx, t, s)
		if len(got.Commits) != 5 || got.Commits[0].SHA != "sha004" || got.Commits[4].SHA != "sha000" {
			t.Fatalf("commits %d: %+v", len(got.Commits), got.Commits)
		}
		if !got.SyncedAt.Equal(later) || !got.CoveredFrom.Equal(epoch()) {
			t.Fatalf("synced %v, covered from %v", got.SyncedAt, got.CoveredFrom)
		}
	})

	t.Run("T-RW-GO-313 concurrent Appends of overlapping commits leave no duplicate", func(t *testing.T) {
		s := open(ctx, t, t.TempDir())
		const writers = 8
		var wg sync.WaitGroup
		errs := make(chan error, writers)
		for w := range writers {
			wg.Go(func() { errs <- s.Append(ctx, key, commits(w*5, 20), time.Time{}, epoch()) }) // overlapping windows of 20 over 0..54
		}
		wg.Wait()
		close(errs)
		for err := range errs {
			if err != nil {
				t.Fatal(err)
			}
		}
		got := load(ctx, t, s)
		seen := map[string]bool{}
		for _, c := range got.Commits {
			if seen[c.SHA] {
				t.Fatalf("duplicate %s", c.SHA)
			}
			seen[c.SHA] = true
		}
		if len(got.Commits) != 55 {
			t.Fatalf("got %d commits, want 55", len(got.Commits))
		}
	})

	t.Run("T-RW-GO-314 Save replaces the whole history of a repository and leaves the others alone", func(t *testing.T) {
		s := open(ctx, t, t.TempDir())
		if err := s.Save(ctx, "github/o/other", domain.StoredHistory{Commits: commits(0, 2), SyncedAt: epoch()}); err != nil {
			t.Fatal(err)
		}
		if err := s.Save(ctx, key, domain.StoredHistory{Commits: commits(0, 4), CoveredFrom: epoch(), SyncedAt: epoch()}); err != nil {
			t.Fatal(err)
		}
		if err := s.Save(ctx, key, domain.StoredHistory{Commits: commits(10, 2), SyncedAt: epoch()}); err != nil {
			t.Fatal(err)
		}
		got := load(ctx, t, s)
		if len(got.Commits) != 2 || got.Commits[0].SHA != "sha011" || !got.CoveredFrom.IsZero() {
			t.Fatalf("got %+v", got)
		}
		if other, _, _ := s.Load(ctx, "github/o/other"); len(other.Commits) != 2 {
			t.Fatalf("the other repository holds %d commits", len(other.Commits))
		}
	})

	t.Run("T-RW-GO-315 creates the data directory when missing", func(t *testing.T) {
		dir := filepath.Join(t.TempDir(), "a", "b")
		s := open(ctx, t, dir)
		if err := s.Save(ctx, key, domain.StoredHistory{Commits: commits(0, 1), SyncedAt: epoch()}); err != nil {
			t.Fatal(err)
		}
		if _, err := os.Stat(filepath.Join(dir, constants.HistoryDBFile)); err != nil {
			t.Fatal(err)
		}
		load(ctx, t, s)
	})

	t.Run("T-RW-GO-326 Append of older overlapping commits is idempotent and moves the coverage back", func(t *testing.T) {
		s := open(ctx, t, t.TempDir())
		if err := s.Save(ctx, key, domain.StoredHistory{Commits: commits(5, 3), CoveredFrom: epoch().Add(5 * time.Hour), SyncedAt: epoch()}); err != nil {
			t.Fatal(err)
		}
		for range 2 {
			if err := s.Append(ctx, key, commits(2, 4), time.Time{}, epoch()); err != nil { // sha005 is already stored
				t.Fatal(err)
			}
		}
		got := load(ctx, t, s)
		if len(got.Commits) != 6 || got.Commits[0].SHA != "sha007" || got.Commits[5].SHA != "sha002" || !got.CoveredFrom.IsZero() {
			t.Fatalf("commits %d: %+v, covered from %v", len(got.Commits), got.Commits, got.CoveredFrom)
		}
	})

	t.Run("T-RW-GO-327 a database written with another schema is discarded and recreated", func(t *testing.T) {
		dir := t.TempDir()
		old, err := sql.Open("sqlite", filepath.Join(dir, constants.HistoryDBFile))
		if err != nil {
			t.Fatal(err)
		}
		_, err = old.ExecContext(ctx, `CREATE TABLE repos (repo_key TEXT PRIMARY KEY, truncated INTEGER NOT NULL, synced_at INTEGER NOT NULL);
			INSERT INTO repos VALUES ('github/o/r', 1, 0)`)
		if err != nil {
			t.Fatal(err)
		}
		_ = old.Close()

		s := open(ctx, t, dir)
		if _, found, err := s.Load(ctx, key); found || err != nil {
			t.Fatalf("found %v, err %v", found, err)
		}
		if err := s.Save(ctx, key, domain.StoredHistory{Commits: commits(0, 2), CoveredFrom: epoch(), SyncedAt: epoch()}); err != nil {
			t.Fatal(err)
		}
		if got := load(ctx, t, s); len(got.Commits) != 2 || !got.CoveredFrom.Equal(epoch()) {
			t.Fatalf("got %+v", got)
		}
	})
}
