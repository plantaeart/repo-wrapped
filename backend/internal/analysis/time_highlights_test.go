package analysis

import (
	"errors"
	"testing"

	"repowrapped/internal/domain"
	"repowrapped/internal/testdoubles"
)

func TestTimeHighlights(t *testing.T) {
	t.Run("T-RW-GO-075 each refuses without commits", func(t *testing.T) {
		for _, s := range []HighlightStrategy{BusiestDay{}, LongestStreak{}, ActivityClock{}} {
			if _, err := s.Compute(Input{}); !errors.Is(err, domain.ErrNotEnoughData) {
				t.Errorf("%s: got %v", s.Kind(), err)
			}
		}
	})

	t.Run("T-RW-GO-076 a user's highlight ignores other people's commits", func(t *testing.T) {
		h := testdoubles.NewHistory().
			Commit("ann", day(1), 1, 1).
			Commit("ann", day(1), 1, 1).
			Commit("bob", day(2), 1, 1).
			Commit("bob", day(2), 1, 1).
			Commit("bob", day(2), 1, 1)
		got := payload[domain.BusiestDayHighlight](t, BusiestDay{}, h, "ann")
		if !got.Date.Equal(utcDay(day(1))) || got.Commits != 2 {
			t.Errorf("got %+v", got)
		}
	})
}
