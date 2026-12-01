package domain

import (
	"fmt"
	"time"
)

const (
	maxLoginLength = 39
	dayLength      = 24 * time.Hour
)

// MinPeriodDay is the earliest day a period may name (the git epoch): earlier instants overflow the stored nanosecond times.
func MinPeriodDay() time.Time { return time.Date(1970, time.January, 1, 0, 0, 0, 0, time.UTC) }

// WrappedRequest is what a caller asks for. The provider token travels apart from it and is never stored.
// From and To are midnight UTC of the first and last day of the period (To inclusive); zero leaves a side open.
type WrappedRequest struct {
	RepoURL string
	Login   string
	From    time.Time
	To      time.Time
}

// Filter is the analysis filter the request asks for; Until is the start of the day after To.
func (r WrappedRequest) Filter() Filter {
	f := Filter{Login: r.Login, From: r.From}
	if !r.To.IsZero() {
		f.Until = r.To.AddDate(0, 0, 1)
	}
	return f
}

// ValidateAt checks the login (empty, or letters, digits and dashes, at most 39 characters) and the period
// (neither bound before MinPeriodDay, From not after To, neither after the day of now).
func (r WrappedRequest) ValidateAt(now time.Time) error {
	if len(r.Login) > maxLoginLength {
		return fmt.Errorf("%w: longer than %d characters", ErrInvalidLogin, maxLoginLength)
	}
	for _, c := range r.Login {
		if !isLoginChar(c) {
			return fmt.Errorf("%w: %q", ErrInvalidLogin, r.Login)
		}
	}
	if (!r.From.IsZero() && r.From.Before(MinPeriodDay())) || (!r.To.IsZero() && r.To.Before(MinPeriodDay())) {
		return fmt.Errorf("%w: before %s", ErrInvalidPeriod, MinPeriodDay().Format(time.DateOnly))
	}
	if !r.From.IsZero() && !r.To.IsZero() && r.From.After(r.To) {
		return fmt.Errorf("%w: from is after to", ErrInvalidPeriod)
	}
	tomorrow := now.UTC().Truncate(dayLength).Add(dayLength)
	if !r.To.IsZero() && !r.To.Before(tomorrow) {
		return fmt.Errorf("%w: to is in the future", ErrInvalidPeriod)
	}
	if !r.From.IsZero() && !r.From.Before(tomorrow) {
		return fmt.Errorf("%w: from is in the future", ErrInvalidPeriod)
	}
	return nil
}

func isLoginChar(c rune) bool {
	return c >= 'a' && c <= 'z' || c >= 'A' && c <= 'Z' || c >= '0' && c <= '9' || c == '-'
}
