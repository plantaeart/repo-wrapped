package domain

import "fmt"

// ErrorCode is a stable wire code of the API; the HTTP layer maps it to a status.
type ErrorCode string

const (
	ErrorCodeRouteNotFound    ErrorCode = "route.notFound"
	ErrorCodeMethodNotAllowed ErrorCode = "route.methodNotAllowed"
	ErrorCodeServerInternal   ErrorCode = "server.internal"

	ErrorCodeRepoURLInvalid       ErrorCode = "repo.url.invalid"
	ErrorCodeRepoURLUnsupported   ErrorCode = "repo.url.unsupported"
	ErrorCodeRepoNotFound         ErrorCode = "repo.notFound"
	ErrorCodeProviderAuthRequired ErrorCode = "provider.authRequired"
	ErrorCodeProviderRateLimited  ErrorCode = "provider.rateLimited"
	ErrorCodeProviderUnavailable  ErrorCode = "provider.unavailable"

	ErrorCodeRequestInvalidBody   ErrorCode = "request.invalidBody"
	ErrorCodeRequestTooLarge      ErrorCode = "request.tooLarge"
	ErrorCodeRequestInvalidLogin  ErrorCode = "request.invalidLogin"
	ErrorCodeRequestInvalidPeriod ErrorCode = "request.invalidPeriod"

	ErrorCodeContributorNotFound ErrorCode = "contributor.notFound"
	ErrorCodeWrappedEmpty        ErrorCode = "wrapped.empty"
	ErrorCodeJobNotFound         ErrorCode = "job.notFound"
	ErrorCodeJobCapacity         ErrorCode = "job.capacity"
)

// ErrorCodeValues lists every code.
func ErrorCodeValues() []ErrorCode {
	return []ErrorCode{
		ErrorCodeRouteNotFound, ErrorCodeMethodNotAllowed, ErrorCodeServerInternal,
		ErrorCodeRepoURLInvalid, ErrorCodeRepoURLUnsupported, ErrorCodeRepoNotFound,
		ErrorCodeProviderAuthRequired, ErrorCodeProviderRateLimited, ErrorCodeProviderUnavailable,
		ErrorCodeRequestInvalidBody, ErrorCodeRequestTooLarge, ErrorCodeRequestInvalidLogin, ErrorCodeRequestInvalidPeriod,
		ErrorCodeContributorNotFound, ErrorCodeWrappedEmpty, ErrorCodeJobNotFound, ErrorCodeJobCapacity,
	}
}

// ParseErrorCode returns the code named s, or an error for an unknown one.
func ParseErrorCode(s string) (ErrorCode, error) {
	for _, c := range ErrorCodeValues() {
		if string(c) == s {
			return c, nil
		}
	}
	return "", fmt.Errorf("unknown error code %q", s)
}
