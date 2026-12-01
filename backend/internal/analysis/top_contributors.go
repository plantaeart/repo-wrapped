package analysis

import (
	"slices"
	"strings"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
)

// TopContributors ranks everyone by commits; for a user it gives their rank instead of the list.
type TopContributors struct{}

func (TopContributors) Kind() domain.HighlightKind { return domain.HighlightKindTopContributors }

func (TopContributors) Compute(in Input) (domain.Highlight, error) {
	tally := tallyContributors(in.AllCommits)
	if len(tally) == 0 {
		return domain.Highlight{}, domain.ErrNotEnoughData
	}
	p := domain.TopContributorsHighlight{Contributors: len(tally)}
	if in.Filter.IsGlobal() {
		for _, t := range tally[:min(constants.TopContributorsCount, len(tally))] {
			p.Top = append(p.Top, domain.RankedContributor{
				Name:         t.name,
				Login:        t.login,
				Commits:      t.commits,
				SharePercent: float64(t.commits) * constants.PercentScale / float64(len(in.AllCommits)),
			})
		}
	} else {
		key := strings.ToLower(in.Filter.Login)
		i := slices.IndexFunc(tally, func(t contributorTally) bool { return t.key == key })
		if i < 0 {
			return domain.Highlight{}, domain.ErrNotEnoughData
		}
		p.Rank = i + 1
	}
	return domain.Highlight{Kind: p.HighlightKind(), Payload: p}, nil
}
