package analysis

import (
	"slices"
	"time"

	"repowrapped/internal/domain"
)

// PullRequests counts opened and merged requests and the median time to merge.
type PullRequests struct{}

func (PullRequests) Kind() domain.HighlightKind { return domain.HighlightKindPullRequests }

func (PullRequests) Compute(in Input) (domain.Highlight, error) {
	if len(in.PullRequests) == 0 {
		return domain.Highlight{}, domain.ErrNotEnoughData
	}
	var timesToMerge []time.Duration
	for _, pr := range in.PullRequests {
		if pr.MergedAt != nil {
			timesToMerge = append(timesToMerge, pr.MergedAt.Sub(pr.CreatedAt))
		}
	}
	p := domain.PullRequestsHighlight{Opened: len(in.PullRequests), Merged: len(timesToMerge)}
	if n := len(timesToMerge); n > 0 {
		slices.Sort(timesToMerge)
		median := (timesToMerge[(n-1)/2] + timesToMerge[n/2]) / 2 //nolint:mnd // mean of the two middle values
		p.MedianMergeHours = median.Hours()
	}
	return domain.Highlight{Kind: p.HighlightKind(), Payload: p}, nil
}
