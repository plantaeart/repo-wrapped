package port

import "time"

// Clock tells the current time, so analysis stays deterministic in tests.
type Clock interface {
	Now() time.Time
}
