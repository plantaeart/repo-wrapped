package app_test

import (
	"errors"
	"fmt"
	"testing"

	"repowrapped/internal/app"
	"repowrapped/internal/domain"
)

func TestErrorCodeOf(t *testing.T) {
	cases := map[error]domain.ErrorCode{
		domain.ErrInvalidURL:               domain.ErrorCodeRepoURLInvalid,
		domain.ErrUnsupportedURL:           domain.ErrorCodeRepoURLUnsupported,
		domain.ErrRepoNotFound:             domain.ErrorCodeRepoNotFound,
		domain.ErrUnauthorized:             domain.ErrorCodeProviderAuthRequired,
		&domain.RateLimitedError{}:         domain.ErrorCodeProviderRateLimited,
		domain.ErrProviderUnavailable:      domain.ErrorCodeProviderUnavailable,
		domain.ErrContributorNotFound:      domain.ErrorCodeContributorNotFound,
		domain.ErrNotEnoughData:            domain.ErrorCodeWrappedEmpty,
		domain.ErrJobNotFound:              domain.ErrorCodeJobNotFound,
		domain.ErrCapacity:                 domain.ErrorCodeJobCapacity,
		domain.ErrInvalidBody:              domain.ErrorCodeRequestInvalidBody,
		domain.ErrBodyTooLarge:             domain.ErrorCodeRequestTooLarge,
		domain.ErrInvalidLogin:             domain.ErrorCodeRequestInvalidLogin,
		errors.New("something unexpected"): domain.ErrorCodeServerInternal,
	}
	for err, want := range cases {
		if got := app.ErrorCodeOf(fmt.Errorf("wrapped: %w", err)); got != want {
			t.Errorf("%v: got %q, want %q", err, got, want)
		}
	}
}
