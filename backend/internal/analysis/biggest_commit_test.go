package analysis

import (
	"strings"
	"testing"
	"unicode/utf8"

	"repowrapped/internal/domain"
	"repowrapped/internal/testdoubles"
)

func TestBiggestCommit(t *testing.T) {
	t.Run("T-RW-GO-077 a tie goes to the earlier commit", func(t *testing.T) {
		h := testdoubles.NewHistory().
			Commit("ann", day(3), 5, 5).
			Commit("ann", day(2), 30, 10).
			Commit("bob", day(1), 20, 20)
		got := payload[domain.BiggestCommitHighlight](t, BiggestCommit{}, h, "")
		if got.SHA != "sha3" || got.Author != "bob" || got.Additions != 20 || got.Deletions != 20 {
			t.Errorf("got %+v", got)
		}
	})

	t.Run("T-RW-GO-140 carries the login of the author", func(t *testing.T) {
		h := testdoubles.NewHistory().Commit("ann", day(1), 5, 5)
		if got := payload[domain.BiggestCommitHighlight](t, BiggestCommit{}, h, ""); got.AuthorLogin != "ann" {
			t.Errorf("got %+v", got)
		}
	})

	t.Run("a headline of exactly 120 characters is kept whole", func(t *testing.T) {
		headline := strings.Repeat("x", 120)
		h := testdoubles.NewHistory().Commit("ann", day(1), 1, 1).Headline(headline)
		if got := payload[domain.BiggestCommitHighlight](t, BiggestCommit{}, h, ""); got.Headline != headline {
			t.Errorf("got %q", got.Headline)
		}
	})

	t.Run("T-RW-GO-078 cuts a long headline to 120 characters with an ellipsis", func(t *testing.T) {
		h := testdoubles.NewHistory().Commit("ann", day(1), 1, 1).Headline(strings.Repeat("é", 200))
		got := payload[domain.BiggestCommitHighlight](t, BiggestCommit{}, h, "")
		if utf8.RuneCountInString(got.Headline) != 120 || !strings.HasSuffix(got.Headline, "…") {
			t.Errorf("got %d runes: %q", utf8.RuneCountInString(got.Headline), got.Headline)
		}
	})
}
