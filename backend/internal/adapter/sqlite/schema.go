package sqlite

// schemaVersion is stored in the database (user_version); a file with another version is only a cache, so it is
// dropped and recreated.
const schemaVersion = 1

const resetSchema = `DROP TABLE IF EXISTS commits; DROP TABLE IF EXISTS repos;`

const schema = `
CREATE TABLE IF NOT EXISTS repos (
	repo_key  TEXT PRIMARY KEY,
	covered_from INTEGER NOT NULL, -- unix nanoseconds, 0 = back to the first commit
	synced_at    INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS commits (
	repo_key     TEXT NOT NULL,
	oid          TEXT NOT NULL,
	headline     TEXT NOT NULL,
	author_id    TEXT NOT NULL,
	author_login TEXT NOT NULL,
	author_name  TEXT NOT NULL,
	committed_at INTEGER NOT NULL,
	additions    INTEGER NOT NULL,
	deletions    INTEGER NOT NULL,
	PRIMARY KEY (repo_key, oid)
);
CREATE INDEX IF NOT EXISTS commits_by_time ON commits (repo_key, committed_at DESC);
`

const (
	upsertRepoSQL = `INSERT INTO repos (repo_key, covered_from, synced_at) VALUES (?, ?, ?)
		ON CONFLICT (repo_key) DO UPDATE SET covered_from = excluded.covered_from, synced_at = excluded.synced_at`
	deleteCommitsSQL = `DELETE FROM commits WHERE repo_key = ?`
	insertCommitSQL  = `INSERT OR IGNORE INTO commits
		(repo_key, oid, headline, author_id, author_login, author_name, committed_at, additions, deletions)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
	// One statement, so the repository row and its commits always come from the same snapshot.
	loadSQL = `SELECT r.covered_from, r.synced_at, COALESCE(c.oid, ''), COALESCE(c.headline, ''), COALESCE(c.author_id, ''),
			COALESCE(c.author_login, ''), COALESCE(c.author_name, ''), COALESCE(c.committed_at, 0),
			COALESCE(c.additions, 0), COALESCE(c.deletions, 0)
		FROM repos r LEFT JOIN commits c ON c.repo_key = r.repo_key
		WHERE r.repo_key = ?
		ORDER BY c.committed_at DESC, c.rowid`
)
