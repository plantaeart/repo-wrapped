package constants

import (
	"os"
	"time"
)

// Local storage of the commit history.
const (
	HistoryDBFile     = "history.db"
	DataDirPerm       = os.FileMode(0o750)
	SQLiteBusyTimeout = 10 * time.Second
)
