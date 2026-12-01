package analysis

import (
	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
)

// Overview totals the (filtered) commits; share is of all commits of the period.
type Overview struct{}

func (Overview) Kind() domain.HighlightKind { return domain.HighlightKindOverview }

func (Overview) Compute(in Input) (domain.Highlight, error) {
	if len(in.Commits) == 0 {
		return domain.Highlight{}, domain.ErrNotEnoughData
	}
	p := domain.OverviewHighlight{
		Commits:       len(in.Commits),
		Contributors:  len(tallyContributors(in.AllCommits)),
		FirstCommitAt: in.Commits[0].CommittedAt,
		AgeDays:       int(in.Now.Sub(in.Repo.CreatedAt).Hours() / constants.HoursPerDay),
		SharePercent:  float64(len(in.Commits)) * constants.PercentScale / float64(len(in.AllCommits)),
	}
	for _, c := range in.Commits {
		p.Additions += c.Additions
		p.Deletions += c.Deletions
		if c.CommittedAt.Before(p.FirstCommitAt) {
			p.FirstCommitAt = c.CommittedAt
		}
	}
	return domain.Highlight{Kind: p.HighlightKind(), Payload: p}, nil
}
