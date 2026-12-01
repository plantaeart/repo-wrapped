package github

import "log/slog"

// ProviderConfig points the provider at GitHub; an empty URL means the public API.
type ProviderConfig struct {
	APIBaseURL   string
	GraphQLURL   string
	DefaultToken string
	Logger       *slog.Logger // nil: no logging
}
