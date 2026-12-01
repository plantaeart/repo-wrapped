package github

type commitCountResponse struct {
	RateLimit  *rateLimitResponse `json:"rateLimit"`
	Repository struct {
		DefaultBranchRef *struct {
			Target struct {
				History struct {
					TotalCount int `json:"totalCount"`
				} `json:"history"`
			} `json:"target"`
		} `json:"defaultBranchRef"`
	} `json:"repository"`
}

// total is the window's commit count; an empty repository has no default branch and so none.
func (r commitCountResponse) total() int {
	if r.Repository.DefaultBranchRef == nil {
		return 0
	}
	return r.Repository.DefaultBranchRef.Target.History.TotalCount
}
