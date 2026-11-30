package github

import (
	"fmt"

	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

// tokenFor picks the request token, else the server default; GitHub GraphQL refuses anonymous calls.
func tokenFor(creds port.Credentials, defaultToken string) (string, error) {
	switch {
	case creds.Token != "":
		return creds.Token, nil
	case defaultToken != "":
		return defaultToken, nil
	default:
		return "", fmt.Errorf("%w: no GitHub token", domain.ErrUnauthorized)
	}
}
