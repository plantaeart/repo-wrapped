package analysis

import (
	"errors"
	"testing"

	"repowrapped/internal/domain"
	"repowrapped/internal/testdoubles"
)

func TestUserFilter(t *testing.T) {
	clock := testdoubles.FixedClock{Time: now()}
	history := testdoubles.NewHistory().Commit("octo", day(1), 1, 1).Commit("bob", day(2), 1, 1)
	input := func(login string) Input {
		return Input{
			AllCommits: history.Commits(),
			Languages:  []domain.LanguageShare{{Name: "Go", Bytes: 1, Percent: 100}},
			Filter:     domain.Filter{Login: login},
		}
	}

	t.Run("T-RW-GO-083 a user run leaves the languages out", func(t *testing.T) {
		for login, wantLanguages := range map[string]bool{"": true, "octo": false} {
			got, err := NewDefaultRegistry(clock).Run(input(login), nil)
			if err != nil {
				t.Fatal(err)
			}
			has := false
			for _, h := range got.Highlights {
				has = has || h.Kind == domain.HighlightKindLanguages
			}
			if has != wantLanguages {
				t.Errorf("login %q: languages present=%v", login, has)
			}
		}
	})

	t.Run("T-RW-GO-084 an unknown user is refused", func(t *testing.T) {
		if _, err := NewDefaultRegistry(clock).Run(input("ghost"), nil); !errors.Is(err, domain.ErrContributorNotFound) {
			t.Errorf("got %v", err)
		}
	})

	t.Run("T-RW-GO-085 the login matches case-insensitively", func(t *testing.T) {
		in, err := applyFilter(input("OCTO"))
		if err != nil || len(in.Commits) != 1 || in.Commits[0].AuthorLogin != "octo" {
			t.Errorf("got %+v, %v", in.Commits, err)
		}
	})
}
