package github

import (
	"context"
	"fmt"
	"net/url"
	"strings"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

// TopContributors reads the REST ranking (the only ranked list GitHub has), most active first.
func (p *Provider) TopContributors(ctx context.Context, ref domain.RepoRef, creds port.Credentials, limit int) ([]domain.Contributor, error) {
	if limit <= 0 {
		return []domain.Contributor{}, nil
	}
	token, err := tokenFor(creds, p.defaultToken)
	if err != nil {
		return nil, err
	}
	path := fmt.Sprintf("/repos/%s/%s/contributors?per_page=%d", url.PathEscape(ref.Owner), url.PathEscape(ref.Name), min(limit, constants.GitHubPageSize))
	var resp []contributorResponse
	if err := p.rest.get(ctx, token, path, &resp); err != nil {
		return nil, err
	}
	resp = resp[:min(len(resp), limit)]
	contributors := make([]domain.Contributor, 0, len(resp))
	for _, c := range resp {
		contributors = append(contributors, domain.Contributor{
			ID:          strings.ToLower(c.Login),
			Login:       c.Login,
			DisplayName: c.Login,
			AvatarURL:   c.AvatarURL,
			Commits:     c.Contributions,
		})
	}
	return contributors, nil
}
