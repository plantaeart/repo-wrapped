package github

import (
	"context"
	"net/http"
)

type restClient struct {
	client  *http.Client
	baseURL string
}

// get reads one REST path and decodes the answer into out; an empty answer (204) leaves out untouched.
func (c *restClient) get(ctx context.Context, token, path string, out any) error {
	_, err := send(ctx, c.client, http.MethodGet, c.baseURL+path, token, nil, out)
	return err
}
