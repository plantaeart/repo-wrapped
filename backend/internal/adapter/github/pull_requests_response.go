package github

type pullRequestsResponse struct {
	Repository struct {
		PullRequests struct {
			TotalCount int               `json:"totalCount"`
			PageInfo   pageInfoResponse  `json:"pageInfo"`
			Nodes      []pullRequestNode `json:"nodes"`
		} `json:"pullRequests"`
	} `json:"repository"`
}
