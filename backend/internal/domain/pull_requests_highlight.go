package domain

// PullRequestsHighlight counts pull requests and gives the median time to merge, in hours.
type PullRequestsHighlight struct {
	Opened           int     `json:"opened"`
	Merged           int     `json:"merged"`
	MedianMergeHours float64 `json:"medianMergeHours"`
}

func (PullRequestsHighlight) HighlightKind() HighlightKind { return HighlightKindPullRequests }
