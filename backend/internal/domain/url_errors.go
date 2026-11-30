package domain

import "errors"

var (
	ErrInvalidURL     = errors.New("invalid repository URL")
	ErrUnsupportedURL = errors.New("unsupported repository URL")
)
