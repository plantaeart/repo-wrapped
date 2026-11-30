package github

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
)

// send performs one authenticated request and decodes a successful JSON answer into out.
// Every failure is already a domain error; the token is only ever put in a header.
func send(ctx context.Context, client *http.Client, method, url, token string, body []byte, out any) (http.Header, error) {
	req, err := http.NewRequestWithContext(ctx, method, url, bytes.NewReader(body))
	if err != nil {
		return nil, fmt.Errorf("build request: %w", err)
	}
	req.Header.Set(headerAuthorization, authScheme+token)
	req.Header.Set(headerAccept, acceptGitHubJSON)
	if body != nil {
		req.Header.Set(constants.HeaderContentType, constants.ContentTypeJSON)
	}
	resp, err := client.Do(req)
	if err != nil {
		return nil, translateTransportError(ctx, err)
	}
	defer resp.Body.Close()
	if resp.StatusCode < http.StatusOK || resp.StatusCode >= http.StatusMultipleChoices {
		return nil, translateStatus(resp)
	}
	if resp.StatusCode == http.StatusNoContent {
		return resp.Header, nil
	}
	if err := json.NewDecoder(resp.Body).Decode(out); err != nil {
		return nil, fmt.Errorf("%w: decode answer: %w", domain.ErrProviderUnavailable, err)
	}
	return resp.Header, nil
}
