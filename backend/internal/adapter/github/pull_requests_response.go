package github

type pullRequestsResponse struct {
	Repository struct {
		PullRequests struct {
			PageInfo pageInfoResponse  `json:"pageInfo"`
			Nodes    []pullRequestNode `json:"nodes"`
		} `json:"pullRequests"`
	} `json:"repository"`
}
