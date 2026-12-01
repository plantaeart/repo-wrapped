package analysis

import (
	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
)

// BiggestCommit finds the commit with the most added plus deleted lines.
type BiggestCommit struct{}

func (BiggestCommit) Kind() domain.HighlightKind { return domain.HighlightKindBiggestCommit }

func (BiggestCommit) Compute(in Input) (domain.Highlight, error) {
	if len(in.Commits) == 0 {
		return domain.Highlight{}, domain.ErrNotEnoughData
	}
	best := in.Commits[0]
	for _, c := range in.Commits[1:] {
		size, bestSize := c.Additions+c.Deletions, best.Additions+best.Deletions
		if size > bestSize || size == bestSize && c.CommittedAt.Before(best.CommittedAt) {
			best = c
		}
	}
	author := best.AuthorLogin
	if author == "" {
		author = best.AuthorName
	}
	p := domain.BiggestCommitHighlight{
		SHA:         best.SHA,
		Headline:    truncateHeadline(best.Headline),
		Author:      author,
		AuthorLogin: best.AuthorLogin,
		Additions:   best.Additions,
		Deletions:   best.Deletions,
		CommittedAt: best.CommittedAt.UTC(),
	}
	return domain.Highlight{Kind: p.HighlightKind(), Payload: p}, nil
}

// truncateHeadline keeps at most HeadlineMaxRunes characters, the last one an ellipsis when cut.
func truncateHeadline(s string) string {
	runes := []rune(s)
	if len(runes) <= constants.HeadlineMaxRunes {
		return s
	}
	return string(runes[:constants.HeadlineMaxRunes-1]) + constants.Ellipsis
}
