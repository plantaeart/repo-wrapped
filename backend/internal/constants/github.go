package constants

import "time"

// GitHub endpoints, host names and paging.
const (
	GitHubGraphQLURL  = "https://api.github.com/graphql"
	GitHubRESTURL     = "https://api.github.com"
	GitHubHostName    = "github.com"
	GitHubWWWHostName = "www.github.com"
	GitHubPageSize    = 100

	ProviderClientTimeout = 30 * time.Second
)
