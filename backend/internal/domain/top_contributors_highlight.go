package domain

// TopContributorsHighlight ranks contributors by commits. Globally Top lists the leaders;
// for one contributor Rank is their place among all Contributors and Top is empty.
type TopContributorsHighlight struct {
	Contributors int                 `json:"contributors"`
	Top          []RankedContributor `json:"top,omitempty"`
	Rank         int                 `json:"rank,omitempty"`
}

func (TopContributorsHighlight) HighlightKind() HighlightKind { return HighlightKindTopContributors }
