// Package github reads repositories from GitHub (GraphQL, plus REST for the contributor ranking).
package github

import (
	"log/slog"
	"net/http"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

// Provider is the GitHub implementation of port.RepoProvider.
type Provider struct {
	sender       *sender
	graphQL      *graphQLClient
	rest         *restClient
	pacer        *pacer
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
	if cfg.Logger == nil {
		cfg.Logger = slog.New(slog.DiscardHandler)
	}
	pacer := newPacer()
	sender := &sender{client: client, log: cfg.Logger, pacer: pacer}
	return &Provider{
		sender:       sender,
		pacer:        pacer,
		graphQL:      &graphQLClient{sender: sender, url: cfg.GraphQLURL},
		rest:         &restClient{sender: sender, baseURL: cfg.APIBaseURL},
		defaultToken: cfg.DefaultToken,
	}
}

func (p *Provider) Provider() domain.Provider { return domain.ProviderGitHub }
