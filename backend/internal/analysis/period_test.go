package analysis

import (
	"errors"
	"testing"

	"repowrapped/internal/domain"
	"repowrapped/internal/testdoubles"
)

func TestPeriod(t *testing.T) {
	clock := testdoubles.FixedClock{Time: now()}
	history := testdoubles.NewHistory().
		Commit("ann", day(1), 1, 1).Commit("ann", day(5), 2, 2).Commit("bob", day(6), 3, 3).Commit("cy", day(9), 4, 4).
		OpenPullRequest("ann", day(1)).OpenPullRequest("bob", day(6))
	langs := []domain.LanguageShare{{Name: "Go", Bytes: 1, Percent: 100}}
	period := domain.Filter{From: day(5), Until: day(9)} // day(9) at noon is excluded
	run := func(f domain.Filter) (domain.Wrapped, error) {
		return NewDefaultRegistry(clock).Run(Input{
			Repo: domain.Repository{CreatedAt: day(1)}, AllCommits: history.Commits(), PullRequests: history.PullRequests(),
			Languages: langs, Filter: f,
		}, nil)
	}

	t.Run("T-RW-GO-203 a period keeps only the commits and pull requests inside it", func(t *testing.T) {
		in, err := applyFilter(Input{AllCommits: history.Commits(), PullRequests: history.PullRequests(), Filter: period})
		if err != nil || len(in.Commits) != 2 || len(in.AllCommits) != 2 || len(in.PullRequests) != 1 || in.PullRequests[0].AuthorLogin != "bob" {
			t.Errorf("commits %d, all %d, pulls %+v, err %v", len(in.Commits), len(in.AllCommits), in.PullRequests, err)
		}
	})

	t.Run("T-RW-GO-204 a user in a period counts the period's commits only", func(t *testing.T) {
		in, err := applyFilter(Input{AllCommits: history.Commits(), PullRequests: history.PullRequests(), Filter: domain.Filter{Login: "ann", From: day(5), Until: day(9)}})
		if err != nil || len(in.Commits) != 1 || len(in.AllCommits) != 2 {
			t.Errorf("commits %d, all %d, err %v", len(in.Commits), len(in.AllCommits), err)
		}
	})

	t.Run("T-RW-GO-205 the overview of a period totals its commits, authors and share", func(t *testing.T) {
		got, err := Overview{}.Compute(mustFilter(t, Input{Repo: domain.Repository{CreatedAt: day(1)}, AllCommits: history.Commits(), Filter: period, Now: now()}))
		if err != nil {
			t.Fatal(err)
		}
		p := got.Payload.(domain.OverviewHighlight)
		if p.Commits != 2 || p.Contributors != 2 || p.SharePercent != 100 || !p.FirstCommitAt.Equal(day(5)) {
			t.Errorf("got %+v", p)
		}
	})

	t.Run("T-RW-GO-206 a period run leaves the languages out", func(t *testing.T) {
		got, err := run(period)
		if err != nil {
			t.Fatal(err)
		}
		for _, h := range got.Highlights {
			if h.Kind == domain.HighlightKindLanguages {
				t.Error("languages present")
			}
		}
	})

	t.Run("T-RW-GO-207 a period with no commit is empty, and for a user it is not found", func(t *testing.T) {
		empty := domain.Filter{From: day(20), Until: day(21)}
		if _, err := run(empty); !errors.Is(err, domain.ErrNotEnoughData) {
			t.Errorf("global: got %v", err)
		}
		empty.Login = "ann"
		if _, err := run(empty); !errors.Is(err, domain.ErrContributorNotFound) {
			t.Errorf("user: got %v", err)
		}
	})
}

func mustFilter(t *testing.T, in Input) Input {
	t.Helper()
	out, err := applyFilter(in)
	if err != nil {
		t.Fatal(err)
	}
	return out
}
