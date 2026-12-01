package app

import (
	"errors"

	"repowrapped/internal/domain"
)

// ErrorCodeOf is the one translation from an error to its wire code, used by jobs and by the HTTP layer.
func ErrorCodeOf(err error) domain.ErrorCode {
	switch {
	case errors.Is(err, domain.ErrInvalidURL):
		return domain.ErrorCodeRepoURLInvalid
	case errors.Is(err, domain.ErrUnsupportedURL):
		return domain.ErrorCodeRepoURLUnsupported
	case errors.Is(err, domain.ErrRepoNotFound):
		return domain.ErrorCodeRepoNotFound
	case errors.Is(err, domain.ErrUnauthorized):
		return domain.ErrorCodeProviderAuthRequired
	case errors.Is(err, domain.ErrRateLimited):
		return domain.ErrorCodeProviderRateLimited
	case errors.Is(err, domain.ErrProviderUnavailable):
		return domain.ErrorCodeProviderUnavailable
	case errors.Is(err, domain.ErrContributorNotFound):
		return domain.ErrorCodeContributorNotFound
	case errors.Is(err, domain.ErrNotEnoughData):
		return domain.ErrorCodeWrappedEmpty
	case errors.Is(err, domain.ErrJobNotFound):
		return domain.ErrorCodeJobNotFound
	case errors.Is(err, domain.ErrCapacity):
		return domain.ErrorCodeJobCapacity
	case errors.Is(err, domain.ErrInvalidBody):
		return domain.ErrorCodeRequestInvalidBody
	case errors.Is(err, domain.ErrBodyTooLarge):
		return domain.ErrorCodeRequestTooLarge
	case errors.Is(err, domain.ErrInvalidLogin):
		return domain.ErrorCodeRequestInvalidLogin
	case errors.Is(err, domain.ErrInvalidPeriod):
		return domain.ErrorCodeRequestInvalidPeriod
	default:
		return domain.ErrorCodeServerInternal
	}
}
