package app

import (
	"fmt"
	"net/url"
	"strings"
	"unicode"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

const defaultScheme = "https://"

// ProviderRegistry is the one place that knows the set of providers.
type ProviderRegistry struct {
	providers []port.RepoProvider
}

// NewProviderRegistry fails when two providers report the same Provider value.
func NewProviderRegistry(providers ...port.RepoProvider) (*ProviderRegistry, error) {
	seen := map[domain.Provider]bool{}
	for _, p := range providers {
		if seen[p.Provider()] {
			return nil, fmt.Errorf("provider %q registered twice", p.Provider())
		}
		seen[p.Provider()] = true
	}
	return &ProviderRegistry{providers: providers}, nil
}

// Providers lists the registered providers, in registration order.
func (r *ProviderRegistry) Providers() []domain.Provider {
	kinds := make([]domain.Provider, len(r.providers))
	for i, p := range r.providers {
		kinds[i] = p.Provider()
	}
	return kinds
}

// Resolve turns raw text into the one provider that claims it and the reference it built.
func (r *ProviderRegistry) Resolve(raw string) (port.RepoProvider, domain.RepoRef, error) {
	u, err := parseRepoURL(raw)
	if err != nil {
		return nil, domain.RepoRef{}, err
	}
	var (
		claimant port.RepoProvider
		ref      domain.RepoRef
		names    []string
	)
	for _, p := range r.providers {
		parsed, claimed, err := p.ParseURL(u)
		if err != nil {
			return nil, domain.RepoRef{}, fmt.Errorf("provider %s: %w", p.Provider(), err)
		}
		if claimed {
			claimant, ref = p, parsed
			names = append(names, string(p.Provider()))
		}
	}
	switch len(names) {
	case 0:
		return nil, domain.RepoRef{}, domain.ErrUnsupportedURL
	case 1:
		return claimant, ref, nil
	default:
		return nil, domain.RepoRef{}, fmt.Errorf("url claimed by several providers: %s", strings.Join(names, ", "))
	}
}

func parseRepoURL(raw string) (*url.URL, error) {
	s := strings.TrimSpace(raw)
	if s == "" || len(s) > constants.MaxURLLength || strings.ContainsFunc(s, isSpaceOrControl) {
		return nil, domain.ErrInvalidURL
	}
	if !strings.Contains(s, "://") {
		s = defaultScheme + s
	}
	u, err := url.Parse(s)
	if err != nil || u.User != nil || !strings.Contains(u.Hostname(), ".") {
		return nil, domain.ErrInvalidURL
	}
	return u, nil
}

func isSpaceOrControl(r rune) bool { return unicode.IsSpace(r) || unicode.IsControl(r) }
