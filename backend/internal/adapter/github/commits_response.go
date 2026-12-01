package github

type commitsResponse struct {
	RateLimit  *rateLimitResponse `json:"rateLimit"`
	Repository struct {
		DefaultBranchRef *struct {
			Target struct {
				History struct {
					PageInfo pageInfoResponse `json:"pageInfo"`
					Nodes    []commitNode     `json:"nodes"`
				} `json:"history"`
			} `json:"target"`
		} `json:"defaultBranchRef"`
	} `json:"repository"`
}
