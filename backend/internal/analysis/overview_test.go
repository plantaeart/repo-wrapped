package analysis

import (
	"errors"
	"testing"
	"time"

	"repowrapped/internal/domain"
	"repowrapped/internal/testdoubles"
)

func TestOverview(t *testing.T) {
	t.Run("T-RW-GO-065 totals match the history", func(t *testing.T) {
		h := testdoubles.NewHistory().
			Commit("ann", day(3), 10, 1).
			Commit("bob", day(2), 20, 2).
			Commit("Ann", day(5), 30, 3)
		got := payload[domain.OverviewHighlight](t, Overview{}, h, "")
		want := domain.OverviewHighlight{
			Commits: 3, Additions: 60, Deletions: 6, Contributors: 2,
			FirstCommitAt: day(2), AgeDays: 10, SharePercent: 100,
		}
		if got != want {
			t.Errorf("got %+v, want %+v", got, want)
		}
	})

	t.Run("T-RW-GO-066 a user gets their own totals and share", func(t *testing.T) {
		h := testdoubles.NewHistory()
		for i := range 100 {
			login := "bob"
			if i%4 == 0 {
				login = "ann"
			}
			h.Commit(login, day(1).Add(time.Duration(i)*time.Hour), 1, 0)
		}
		got := payload[domain.OverviewHighlight](t, Overview{}, h, "ANN")
		if got.Commits != 25 || got.SharePercent != 25 || got.Additions != 25 {
			t.Errorf("got %+v", got)
		}
	})

	t.Run("T-RW-GO-067 refuses without commits", func(t *testing.T) {
		prOnly := testdoubles.NewHistory().OpenPullRequest("ann", day(1))
		for name, in := range map[string]Input{
			"global":       {},
			"user":         {Filter: domain.Filter{Login: "ann"}},
			"pull request": inputOf(t, prOnly, "ann"),
		} {
			if _, err := (Overview{}).Compute(in); !errors.Is(err, domain.ErrNotEnoughData) {
				t.Errorf("%s: got %v", name, err)
			}
		}
	})
}
