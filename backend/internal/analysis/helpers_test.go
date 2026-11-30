package analysis

import (
	"testing"
	"time"

	"repowrapped/internal/domain"
	"repowrapped/internal/testdoubles"
)

func now() time.Time { return time.Date(2026, time.March, 31, 12, 0, 0, 0, time.UTC) }

// day is 2026-01-<d> at 12:00 UTC.
func day(d int) time.Time { return time.Date(2026, time.January, d, 12, 0, 0, 0, time.UTC) }

// hour is 2026-01-01 at h:m UTC.
func hour(h, m int) time.Time { return time.Date(2026, time.January, 1, h, m, 0, 0, time.UTC) }

// inputOf applies the filter the way the registry does.
func inputOf(t *testing.T, h *testdoubles.History, login string) Input {
	t.Helper()
	in, err := applyFilter(Input{
		Repo:         domain.Repository{CreatedAt: now().AddDate(0, 0, -10)},
		AllCommits:   h.Commits(),
		PullRequests: h.PullRequests(),
		Filter:       domain.Filter{Login: login},
		Now:          now(),
	})
	if err != nil {
		t.Fatal(err)
	}
	return in
}

// payload runs the strategy on the history and returns the payload.
func payload[P domain.HighlightPayload](t *testing.T, s HighlightStrategy, h *testdoubles.History, login string) P {
	t.Helper()
	got, err := s.Compute(inputOf(t, h, login))
	if err != nil {
		t.Fatal(err)
	}
	return got.Payload.(P)
}
