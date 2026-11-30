package memory

import (
	"time"

	"repowrapped/internal/domain"
)

type cachedResult struct {
	wrapped  domain.Wrapped
	storedAt time.Time
}
