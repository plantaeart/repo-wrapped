package analysis

import (
	"cmp"
	"slices"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
)

// Languages lists the top languages and groups the rest as "other"; it is repository-wide, so a user or period run leaves it out.
type Languages struct{}

func (Languages) Kind() domain.HighlightKind { return domain.HighlightKindLanguages }

func (Languages) Compute(in Input) (domain.Highlight, error) {
	if !in.Filter.IsGlobal() || in.Filter.HasPeriod() || len(in.Languages) == 0 {
		return domain.Highlight{}, domain.ErrNotEnoughData
	}
	sorted := slices.SortedFunc(slices.Values(in.Languages), func(a, b domain.LanguageShare) int {
		return cmp.Or(cmp.Compare(b.Bytes, a.Bytes), cmp.Compare(a.Name, b.Name))
	})
	top := sorted[:min(constants.TopLanguagesCount, len(sorted))]
	if rest := sorted[len(top):]; len(rest) > 0 {
		other := domain.LanguageShare{Name: constants.OtherLanguageName}
		for _, l := range rest {
			other.Bytes += l.Bytes
			other.Percent += l.Percent
		}
		top = append(top, other)
	}
	p := domain.LanguagesHighlight{Languages: top}
	return domain.Highlight{Kind: p.HighlightKind(), Payload: p}, nil
}
