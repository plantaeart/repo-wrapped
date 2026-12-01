package analysis

import (
	"cmp"
	"slices"
	"strings"
	"time"

	"repowrapped/internal/domain"
)

// contributorTally is one person's commits. People are told apart by lower-case login,
// else by author id (an unlinked email); the shown name is never an email.
type contributorTally struct {
	key     string
	name    string
	login   string
	commits int
	first   time.Time
}

// tallyContributors ranks by commits descending, then earliest first commit, then key.
func tallyContributors(commits []domain.Commit) []contributorTally {
	byKey := map[string]*contributorTally{}
	for _, c := range commits {
		key := strings.ToLower(c.AuthorLogin)
		name := c.AuthorLogin
		if key == "" {
			key, name = c.AuthorID, c.AuthorName
		}
		t := byKey[key]
		if t == nil {
			t = &contributorTally{key: key}
			byKey[key] = t
		}
		t.commits++
		if t.first.IsZero() || c.CommittedAt.Before(t.first) {
			t.first, t.name, t.login = c.CommittedAt, name, c.AuthorLogin
		}
	}
	out := make([]contributorTally, 0, len(byKey))
	for _, t := range byKey {
		out = append(out, *t)
	}
	slices.SortFunc(out, func(a, b contributorTally) int {
		return cmp.Or(
			cmp.Compare(b.commits, a.commits),
			a.first.Compare(b.first),
			cmp.Compare(a.key, b.key),
		)
	})
	return out
}
