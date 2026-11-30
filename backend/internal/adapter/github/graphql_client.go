package github

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"

	"repowrapped/internal/domain"
)

type graphQLClient struct {
	client *http.Client
	url    string
}

// do runs one query and decodes its data into out.
func (c *graphQLClient) do(ctx context.Context, token, query string, vars map[string]any, out any) error {
	body, err := json.Marshal(map[string]any{"query": query, "variables": vars})
	if err != nil {
		return fmt.Errorf("encode query: %w", err)
	}
	var envelope graphQLEnvelope
	header, err := send(ctx, c.client, http.MethodPost, c.url, token, body, &envelope)
	if err != nil {
		return err
	}
	if len(envelope.Errors) > 0 {
		return translateGraphQLErrors(envelope.Errors, header)
	}
	if err := json.Unmarshal(envelope.Data, out); err != nil {
		return fmt.Errorf("%w: decode data: %w", domain.ErrProviderUnavailable, err)
	}
	return nil
}
