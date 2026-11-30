package github

import (
	"fmt"
	"net/url"
	"strings"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
)

const (
	gitSuffix    = ".git"
	minPathParts = 2 // owner and name
)

// ParseURL claims github.com and www.github.com URLs; the path after owner/name is ignored.
func (p *Provider) ParseURL(u *url.URL) (domain.RepoRef, bool, error) {
	switch strings.ToLower(u.Hostname()) {
	case constants.GitHubHostName, constants.GitHubWWWHostName:
	default:
		return domain.RepoRef{}, false, nil
	}
	parts := strings.Split(strings.Trim(u.Path, "/"), "/")
	if len(parts) < minPathParts {
		return domain.RepoRef{}, true, fmt.Errorf("%w: expected owner and name", domain.ErrInvalidURL)
	}
	ref, err := domain.NewRepoRef(domain.ProviderGitHub, parts[0], strings.TrimSuffix(parts[1], gitSuffix))
	if err != nil {
		return domain.RepoRef{}, true, fmt.Errorf("%w: %w", domain.ErrInvalidURL, err)
	}
	return ref, true, nil
}
