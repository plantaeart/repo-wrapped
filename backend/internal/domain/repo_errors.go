package domain

import "errors"

var (
	ErrInvalidRepoRef = errors.New("invalid repository reference")
	ErrRepoNotFound   = errors.New("repository not found")
)
