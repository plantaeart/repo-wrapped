package github

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"log/slog"
	"net/http"
	"strconv"
	"time"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
)

// sender performs authenticated requests, retrying transient failures. The token is only ever put in a header.
type sender struct {
	client *http.Client
	log    *slog.Logger
	pacer  *pacer
}

// send performs a request (up to GitHubMaxAttempts times for a transient failure) and decodes a successful JSON
// answer into out. Every failure is already a domain error. The pacer holds the request while a Retry-After
// pause is in force and learns from the outcome.
func (s *sender) send(ctx context.Context, method, url, token string, body []byte, out any) (http.Header, error) {
	for attempt := 1; ; attempt++ {
		if err := s.pacer.wait(ctx); err != nil {
			return nil, err
		}
		header, retryAfter, retryable, err := s.attempt(ctx, method, url, token, body, out)
		if err == nil {
			s.pacer.succeeded()
			return header, nil
		}
		if retryable || errors.Is(err, domain.ErrRateLimited) {
			s.pacer.failed(retryAfter)
		}
		if errors.Is(err, domain.ErrProviderUnavailable) {
			s.log.Warn("github request failed", "attempt", attempt, "error", err)
		}
		if !retryable || attempt >= constants.GitHubMaxAttempts {
			return nil, err
		}
		if retryAfter == 0 { // else the pause the pacer just set holds this request, and every other
			if err := s.pacer.sleep(ctx, constants.GitHubRetryBackoff<<(attempt-1)); err != nil {
				return nil, err
			}
		}
	}
}

// attempt makes one request; retryable says the failure is transient, retryAfter is the server's hint (zero: none).
func (s *sender) attempt(ctx context.Context, method, url, token string, body []byte, out any) (header http.Header, retryAfter time.Duration, retryable bool, err error) {
	req, err := http.NewRequestWithContext(ctx, method, url, bytes.NewReader(body))
	if err != nil {
		return nil, 0, false, fmt.Errorf("build request: %w", err)
	}
	req.Header.Set(headerAuthorization, authScheme+token)
	req.Header.Set(headerAccept, acceptGitHubJSON)
	if body != nil {
		req.Header.Set(constants.HeaderContentType, constants.ContentTypeJSON)
	}
	resp, err := s.client.Do(req)
	if err != nil {
		return nil, 0, ctx.Err() == nil, translateTransportError(ctx, err)
	}
	defer resp.Body.Close()
	if resp.StatusCode < http.StatusOK || resp.StatusCode >= http.StatusMultipleChoices {
		seconds, _ := strconv.Atoi(resp.Header.Get(constants.HeaderRetryAfter))
		retryAfter = time.Duration(seconds) * time.Second
		return nil, retryAfter, isTransientStatus(resp.StatusCode) || retryAfter > 0 && isRateLimitStatus(resp.StatusCode), translateStatus(resp)
	}
	if resp.StatusCode == http.StatusNoContent {
		return resp.Header, 0, false, nil
	}
	if err := json.NewDecoder(resp.Body).Decode(out); err != nil {
		return nil, 0, false, fmt.Errorf("%w: decode answer: %w", domain.ErrProviderUnavailable, err)
	}
	return resp.Header, 0, false, nil
}

func isTransientStatus(status int) bool {
	return status == http.StatusBadGateway || status == http.StatusServiceUnavailable || status == http.StatusGatewayTimeout
}

// isRateLimitStatus is a status GitHub answers a secondary rate limit with.
func isRateLimitStatus(status int) bool {
	return status == http.StatusTooManyRequests || status == http.StatusForbidden
}

// sleepContext waits d, or returns the context's error as soon as it is done.
func sleepContext(ctx context.Context, d time.Duration) error {
	timer := time.NewTimer(d)
	defer timer.Stop()
	select {
	case <-ctx.Done():
		return ctx.Err()
	case <-timer.C:
		return nil
	}
}
