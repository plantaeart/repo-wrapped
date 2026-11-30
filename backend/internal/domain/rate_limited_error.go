package domain

import (
	"errors"
	"fmt"
	"time"
)

// ErrRateLimited matches any RateLimitedError through errors.Is.
var ErrRateLimited = errors.New("provider rate limit reached")

// RateLimitedError says when the provider lets the caller in again; the zero time means unknown.
type RateLimitedError struct {
	ResetAt time.Time
}

func (e *RateLimitedError) Error() string {
	if e.ResetAt.IsZero() {
		return ErrRateLimited.Error()
	}
	return fmt.Sprintf("%s until %s", ErrRateLimited, e.ResetAt.UTC().Format(time.RFC3339))
}

func (e *RateLimitedError) Is(target error) bool { return target == ErrRateLimited }
