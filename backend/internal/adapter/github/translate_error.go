package github

import (
	"context"
	"fmt"
	"net/http"
	"strconv"
	"time"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
)

// translateTransportError keeps the caller's own cancellation and turns any other failure into unavailability.
func translateTransportError(ctx context.Context, err error) error {
	if ctxErr := ctx.Err(); ctxErr != nil {
		return ctxErr
	}
	return fmt.Errorf("%w: %w", domain.ErrProviderUnavailable, err)
}

// translateStatus maps a non-2xx answer; it never reads the body or echoes a header, so no secret leaks.
func translateStatus(resp *http.Response) error {
	// a secondary (abuse) limit has no remaining counter, only a retry-after
	exhausted := resp.Header.Get(headerRateLimitRemaining) == rateLimitExhausted || resp.Header.Get(constants.HeaderRetryAfter) != ""
	switch {
	case resp.StatusCode == http.StatusUnauthorized:
		return fmt.Errorf("%w: github answered %d", domain.ErrUnauthorized, resp.StatusCode)
	case resp.StatusCode == http.StatusTooManyRequests, resp.StatusCode == http.StatusForbidden && exhausted:
		return rateLimited(resp.Header)
	case resp.StatusCode == http.StatusForbidden:
		return fmt.Errorf("%w: github answered %d", domain.ErrUnauthorized, resp.StatusCode)
	case resp.StatusCode == http.StatusNotFound:
		return fmt.Errorf("%w: github answered %d", domain.ErrRepoNotFound, resp.StatusCode)
	default:
		return fmt.Errorf("%w: github answered %d", domain.ErrProviderUnavailable, resp.StatusCode)
	}
}

// translateGraphQLErrors maps the first error type of a 200 answer; header carries the rate-limit reset.
func translateGraphQLErrors(errs []graphQLError, header http.Header) error {
	switch first := errs[0]; first.Type {
	case errorTypeNotFound:
		return fmt.Errorf("%w: github could not resolve it", domain.ErrRepoNotFound)
	case errorTypeRateLimited:
		return rateLimited(header)
	default:
		return fmt.Errorf("%w: github error %q", domain.ErrProviderUnavailable, first.Type)
	}
}

func rateLimited(header http.Header) error {
	reset, err := strconv.ParseInt(header.Get(headerRateLimitReset), decimalBase, int64Bits)
	if err != nil {
		return &domain.RateLimitedError{}
	}
	return &domain.RateLimitedError{ResetAt: time.Unix(reset, 0).UTC()}
}
