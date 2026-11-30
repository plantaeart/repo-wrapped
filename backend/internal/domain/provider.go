package domain

import (
	"encoding/json"
	"fmt"
)

// Provider names a source of repositories.
type Provider string

const (
	ProviderGitHub Provider = "github"
)

// ProviderValues lists every Provider in declaration order.
func ProviderValues() []Provider {
	return []Provider{ProviderGitHub}
}

// ParseProvider returns the Provider spelled exactly s, or ErrUnknownProvider.
func ParseProvider(s string) (Provider, error) {
	for _, p := range ProviderValues() {
		if string(p) == s {
			return p, nil
		}
	}
	return "", fmt.Errorf("%w: %q", ErrUnknownProvider, s)
}

// UnmarshalJSON applies ParseProvider to the decoded string.
func (p *Provider) UnmarshalJSON(data []byte) error {
	var s string
	if err := json.Unmarshal(data, &s); err != nil {
		return err
	}
	parsed, err := ParseProvider(s)
	if err != nil {
		return err
	}
	*p = parsed
	return nil
}
