package github

import "time"

type repositoryResponse struct {
	Repository struct {
		Name           string    `json:"name"`
		Description    string    `json:"description"`
		CreatedAt      time.Time `json:"createdAt"`
		StargazerCount int       `json:"stargazerCount"`
		URL            string    `json:"url"`
		Owner          struct {
			Login string `json:"login"`
		} `json:"owner"`
		DefaultBranchRef *struct {
			Name string `json:"name"`
		} `json:"defaultBranchRef"`
	} `json:"repository"`
}
