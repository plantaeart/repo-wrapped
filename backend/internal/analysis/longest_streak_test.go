package analysis

import (
	"testing"

	"repowrapped/internal/domain"
	"repowrapped/internal/testdoubles"
)

func TestLongestStreak(t *testing.T) {
	t.Run("T-RW-GO-072 a tie goes to the earlier run", func(t *testing.T) {
		h := testdoubles.NewHistory()
		for _, d := range []int{5, 6, 7, 7, 1, 2, 3, 3, 10} {
			h.Commit("ann", day(d), 1, 1)
		}
		got := payload[domain.LongestStreakHighlight](t, LongestStreak{}, h, "")
		want := domain.LongestStreakHighlight{Days: 3, Start: utcDay(day(1)), End: utcDay(day(3))}
		if got != want {
			t.Errorf("got %+v, want %+v", got, want)
		}
	})

	t.Run("a later, longer run wins", func(t *testing.T) {
		h := testdoubles.NewHistory()
		for _, d := range []int{1, 2, 10, 11, 12, 13} {
			h.Commit("ann", day(d), 1, 1)
		}
		got := payload[domain.LongestStreakHighlight](t, LongestStreak{}, h, "")
		if got.Days != 4 || !got.Start.Equal(utcDay(day(10))) || !got.End.Equal(utcDay(day(13))) {
			t.Errorf("got %+v", got)
		}
	})
}
