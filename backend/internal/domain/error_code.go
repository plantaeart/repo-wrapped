package domain

import "fmt"

// ErrorCode is a stable wire code of the API; the HTTP layer maps it to a status.
type ErrorCode string

const (
	ErrorCodeRouteNotFound    ErrorCode = "route.notFound"
	ErrorCodeMethodNotAllowed ErrorCode = "route.methodNotAllowed"
	ErrorCodeServerInternal   ErrorCode = "server.internal"
)

// ErrorCodeValues lists every code.
func ErrorCodeValues() []ErrorCode {
	return []ErrorCode{ErrorCodeRouteNotFound, ErrorCodeMethodNotAllowed, ErrorCodeServerInternal}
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
