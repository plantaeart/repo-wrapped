package analysis

import (
	"testing"

	"repowrapped/internal/domain"
	"repowrapped/internal/testdoubles"
)

func TestBusiestDay(t *testing.T) {
	t.Run("T-RW-GO-071 a tie goes to the earlier day", func(t *testing.T) {
		h := testdoubles.NewHistory()
		for range 9 {
			h.Commit("ann", day(5), 1, 1)
		}
		for range 9 {
			h.Commit("ann", day(2), 1, 1)
		}
		h.Commit("ann", day(7), 1, 1)
		got := payload[domain.BusiestDayHighlight](t, BusiestDay{}, h, "")
		if !got.Date.Equal(utcDay(day(2))) || got.Commits != 9 {
			t.Errorf("got %+v", got)
		}
	})
}
