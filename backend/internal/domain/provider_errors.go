package domain

import "errors"

var (
	ErrUnknownProvider     = errors.New("unknown provider")
	ErrUnauthorized        = errors.New("provider credentials missing or refused")
	ErrProviderUnavailable = errors.New("provider unavailable")
)
