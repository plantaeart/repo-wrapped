package analysis

import (
	"testing"

	"repowrapped/internal/domain"
	"repowrapped/internal/testdoubles"
)

func TestActivityClock(t *testing.T) {
	t.Run("T-RW-GO-073 counts commits per UTC hour", func(t *testing.T) {
		h := testdoubles.NewHistory().
			Commit("ann", hour(2, 10), 1, 1).
			Commit("ann", hour(2, 50), 1, 1).
			Commit("ann", hour(14, 0), 1, 1)
		got := payload[domain.ActivityClockHighlight](t, ActivityClock{}, h, "")
		if len(got.Hours) != 24 || got.Hours[2] != 2 || got.Hours[14] != 1 || got.PeakHour != 2 {
			t.Errorf("got %+v", got)
		}
	})

	t.Run("T-RW-GO-074 classifies the chronotype by the peak hour", func(t *testing.T) {
		for peak, want := range map[int]domain.Chronotype{
			5: domain.ChronotypeEarlyBird, 7: domain.ChronotypeEarlyBird, 11: domain.ChronotypeEarlyBird,
			12: domain.ChronotypeDayWalker, 15: domain.ChronotypeDayWalker, 21: domain.ChronotypeDayWalker,
			22: domain.ChronotypeNightOwl, 23: domain.ChronotypeNightOwl, 0: domain.ChronotypeNightOwl, 4: domain.ChronotypeNightOwl,
		} {
			h := testdoubles.NewHistory().Commit("ann", hour(peak, 0), 1, 1)
			if got := payload[domain.ActivityClockHighlight](t, ActivityClock{}, h, ""); got.Chronotype != want {
				t.Errorf("peak %d: got %q, want %q", peak, got.Chronotype, want)
			}
		}
	})
}
