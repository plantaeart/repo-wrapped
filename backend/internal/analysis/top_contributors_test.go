package analysis

import (
	"errors"
	"slices"
	"testing"

	"repowrapped/internal/domain"
	"repowrapped/internal/testdoubles"
)

// sevenContributors: a7 b5 c3 e2 (first on day 3) d2 (first on day 5) f1 g1.
func sevenContributors() *testdoubles.History {
	h := testdoubles.NewHistory()
	counts := []struct {
		login string
		n     int
		first int
	}{{"a", 7, 1}, {"b", 5, 1}, {"c", 3, 1}, {"d", 2, 5}, {"e", 2, 3}, {"f", 1, 8}, {"g", 1, 9}}
	for _, c := range counts {
		for i := range c.n {
			h.Commit(c.login, day(c.first+i), 1, 1)
		}
	}
	return h
}

func TestTopContributors(t *testing.T) {
	t.Run("T-RW-GO-068 lists five, ties by earliest first commit", func(t *testing.T) {
		got := payload[domain.TopContributorsHighlight](t, TopContributors{}, sevenContributors(), "")
		var names []string
		for _, c := range got.Top {
			names = append(names, c.Name)
		}
		if want := []string{"a", "b", "c", "e", "d"}; !slices.Equal(names, want) {
			t.Errorf("got %v, want %v", names, want)
		}
		if got.Top[0].Commits != 7 || got.Top[0].SharePercent != 7.0*100/21 {
			t.Errorf("first %+v", got.Top[0])
		}
	})

	t.Run("T-RW-GO-069 a user gets their rank among all", func(t *testing.T) {
		got := payload[domain.TopContributorsHighlight](t, TopContributors{}, sevenContributors(), "c")
		if got.Rank != 3 || got.Contributors != 7 {
			t.Errorf("got %+v", got)
		}
	})

	t.Run("T-RW-GO-139 each ranked contributor carries its login, empty when the author is not linked", func(t *testing.T) {
		got := payload[domain.TopContributorsHighlight](t, TopContributors{}, sevenContributors(), "")
		if got.Top[0].Login != "a" || got.Top[1].Login != "b" {
			t.Errorf("got %+v", got.Top[:2])
		}
		commits := []domain.Commit{{AuthorID: "ann@example.com", AuthorName: "Ann Lee", CommittedAt: day(1)}}
		unlinked, err := TopContributors{}.Compute(Input{AllCommits: commits, Commits: commits})
		if err != nil {
			t.Fatal(err)
		}
		if login := unlinked.Payload.(domain.TopContributorsHighlight).Top[0].Login; login != "" {
			t.Errorf("got %q", login)
		}
	})

	t.Run("a user with pull requests only has no rank", func(t *testing.T) {
		h := testdoubles.NewHistory().Commit("bob", day(1), 1, 1).OpenPullRequest("ann", day(1))
		if _, err := (TopContributors{}).Compute(inputOf(t, h, "ann")); !errors.Is(err, domain.ErrNotEnoughData) {
			t.Errorf("got %v", err)
		}
	})

	t.Run("an author without a login is shown by name, never by email", func(t *testing.T) {
		commits := []domain.Commit{{AuthorID: "ann@example.com", AuthorName: "Ann Lee", CommittedAt: day(1)}}
		got, err := TopContributors{}.Compute(Input{AllCommits: commits, Commits: commits})
		if err != nil {
			t.Fatal(err)
		}
		if name := got.Payload.(domain.TopContributorsHighlight).Top[0].Name; name != "Ann Lee" {
			t.Errorf("got %q", name)
		}
	})

	t.Run("T-RW-GO-070 one login in two spellings is one contributor", func(t *testing.T) {
		h := testdoubles.NewHistory().Commit("Octo", day(1), 1, 1).Commit("octo", day(2), 1, 1)
		got := payload[domain.TopContributorsHighlight](t, TopContributors{}, h, "")
		if got.Contributors != 1 || len(got.Top) != 1 || got.Top[0].Commits != 2 {
			t.Errorf("got %+v", got)
		}
	})
}
