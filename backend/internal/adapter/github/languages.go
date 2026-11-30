package github

import (
	"context"

	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

// Languages gives each language's share of the bytes, largest first (the query orders them).
func (p *Provider) Languages(ctx context.Context, ref domain.RepoRef, creds port.Credentials) ([]domain.LanguageShare, error) {
	token, err := tokenFor(creds, p.defaultToken)
	if err != nil {
		return nil, err
	}
	var resp languagesResponse
	if err := p.graphQL.do(ctx, token, queryLanguages, repoVars(ref), &resp); err != nil {
		return nil, err
	}
	edges := resp.Repository.Languages.Edges
	var total int64
	for _, e := range edges {
		total += e.Size
	}
	if total == 0 {
		return []domain.LanguageShare{}, nil
	}
	shares := make([]domain.LanguageShare, 0, len(edges))
	for _, e := range edges {
		shares = append(shares, domain.LanguageShare{
			Name:    e.Node.Name,
			Bytes:   e.Size,
			Percent: float64(e.Size) * percentFactor / float64(total),
		})
	}
	return shares, nil
}
