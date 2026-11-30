// Package github reads repositories from GitHub (GraphQL, plus REST for the contributor ranking).
package github

import (
	"net/http"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

// Provider is the GitHub implementation of port.RepoProvider.
type Provider struct {
	graphQL      *graphQLClient
	rest         *restClient
	defaultToken string
}

var _ port.RepoProvider = (*Provider)(nil)

// NewProvider builds a provider over client; the default token is used when a caller brings none.
func NewProvider(cfg ProviderConfig, client *http.Client) *Provider {
	if cfg.APIBaseURL == "" {
		cfg.APIBaseURL = constants.GitHubRESTURL
	}
	if cfg.GraphQLURL == "" {
		cfg.GraphQLURL = constants.GitHubGraphQLURL
	}
	return &Provider{
		graphQL:      &graphQLClient{client: client, url: cfg.GraphQLURL},
		rest:         &restClient{client: client, baseURL: cfg.APIBaseURL},
		defaultToken: cfg.DefaultToken,
	}
}

func (p *Provider) Provider() domain.Provider { return domain.ProviderGitHub }
