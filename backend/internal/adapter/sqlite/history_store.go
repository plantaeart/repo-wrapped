// Package sqlite keeps the commit history of repositories in a local SQLite file (pure Go driver, no cgo).
package sqlite

import (
	"context"
	"database/sql"
	"fmt"
	"net/url"
	"os"
	"path/filepath"
	"strconv"
	"time"

	_ "modernc.org/sqlite" // registers the "sqlite" driver

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

const driverName = "sqlite"

// HistoryStore is a port.HistoryStore over one SQLite file in WAL mode. Writes are single transactions,
// so concurrent writers never leave duplicate or half written history.
type HistoryStore struct {
	db *sql.DB
}

var _ port.HistoryStore = (*HistoryStore)(nil)

// Open creates dir when missing and opens (creating it when new) the history database inside it.
func Open(ctx context.Context, dir string) (*HistoryStore, error) {
	if err := os.MkdirAll(dir, constants.DataDirPerm); err != nil {
		return nil, fmt.Errorf("data dir: %w", err)
	}
	path, err := filepath.Abs(filepath.Join(dir, constants.HistoryDBFile))
	if err != nil {
		return nil, err
	}
	query := url.Values{
		"_pragma": {"journal_mode(WAL)", "busy_timeout(" + strconv.Itoa(int(constants.SQLiteBusyTimeout.Milliseconds())) + ")"},
		"_txlock": {"immediate"}, // take the write lock at BEGIN, so a waiting writer retries instead of failing
	}
	db, err := sql.Open(driverName, (&url.URL{Scheme: "file", Path: path, RawQuery: query.Encode()}).String())
	if err != nil {
		return nil, err
	}
	if err := migrate(ctx, db); err != nil {
		_ = db.Close()
		return nil, fmt.Errorf("history schema: %w", err)
	}
	return &HistoryStore{db: db}, nil
}

// migrate creates the schema, first dropping the content of a database written with another version.
func migrate(ctx context.Context, db *sql.DB) error {
	var version int
	if err := db.QueryRowContext(ctx, "PRAGMA user_version").Scan(&version); err != nil {
		return err
	}
	if version != schemaVersion {
		if _, err := db.ExecContext(ctx, resetSchema); err != nil {
			return err
		}
	}
	if _, err := db.ExecContext(ctx, schema); err != nil {
		return err
	}
	_, err := db.ExecContext(ctx, "PRAGMA user_version = "+strconv.Itoa(schemaVersion))
	return err
}

// unixNano keeps the zero time as 0: UnixNano is undefined for it.
func unixNano(t time.Time) int64 {
	if t.IsZero() {
		return 0
	}
	return t.UnixNano()
}

func fromUnixNano(n int64) time.Time {
	if n == 0 {
		return time.Time{}
	}
	return time.Unix(0, n).UTC()
}

// Close releases the database; call it once every job has stopped.
func (s *HistoryStore) Close() error { return s.db.Close() }

func (s *HistoryStore) Load(ctx context.Context, key string) (domain.StoredHistory, bool, error) {
	rows, err := s.db.QueryContext(ctx, loadSQL, key)
	if err != nil {
		return domain.StoredHistory{}, false, err
	}
	defer rows.Close()
	var (
		history domain.StoredHistory
		found   bool
	)
	for rows.Next() {
		var (
			coveredFrom, syncedAt, committedAt int64
			c                                  domain.Commit
		)
		if err := rows.Scan(&coveredFrom, &syncedAt, &c.SHA, &c.Headline, &c.AuthorID, &c.AuthorLogin, &c.AuthorName, &committedAt, &c.Additions, &c.Deletions); err != nil {
			return domain.StoredHistory{}, false, err
		}
		found = true
		history.CoveredFrom, history.SyncedAt = fromUnixNano(coveredFrom), time.Unix(0, syncedAt).UTC()
		if c.SHA != "" { // a repository saved without commits comes back as one row of NULLs
			c.CommittedAt = time.Unix(0, committedAt).UTC()
			history.Commits = append(history.Commits, c)
		}
	}
	return history, found, rows.Err()
}

func (s *HistoryStore) Save(ctx context.Context, key string, history domain.StoredHistory) error {
	return s.inTx(ctx, func(tx *sql.Tx) error {
		if _, err := tx.ExecContext(ctx, deleteCommitsSQL, key); err != nil {
			return err
		}
		if _, err := tx.ExecContext(ctx, upsertRepoSQL, key, unixNano(history.CoveredFrom), history.SyncedAt.UnixNano()); err != nil {
			return err
		}
		return insertCommits(ctx, tx, key, history.Commits)
	})
}

func (s *HistoryStore) Append(ctx context.Context, key string, commits []domain.Commit, coveredFrom, syncedAt time.Time) error {
	return s.inTx(ctx, func(tx *sql.Tx) error {
		if _, err := tx.ExecContext(ctx, upsertRepoSQL, key, unixNano(coveredFrom), syncedAt.UnixNano()); err != nil {
			return err
		}
		return insertCommits(ctx, tx, key, commits)
	})
}

func (s *HistoryStore) inTx(ctx context.Context, fn func(*sql.Tx) error) error {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	if err := fn(tx); err != nil {
		_ = tx.Rollback()
		return err
	}
	return tx.Commit()
}

func insertCommits(ctx context.Context, tx *sql.Tx, key string, commits []domain.Commit) error {
	stmt, err := tx.PrepareContext(ctx, insertCommitSQL)
	if err != nil {
		return err
	}
	defer stmt.Close()
	for _, c := range commits {
		if _, err := stmt.ExecContext(ctx, key, c.SHA, c.Headline, c.AuthorID, c.AuthorLogin, c.AuthorName, c.CommittedAt.UnixNano(), c.Additions, c.Deletions); err != nil {
			return err
		}
	}
	return nil
}
