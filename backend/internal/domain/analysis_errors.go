package domain

import "errors"

var (
	ErrUnknownHighlightKind = errors.New("unknown highlight kind")
	ErrNotEnoughData        = errors.New("not enough data")
	ErrContributorNotFound  = errors.New("contributor not found")
)
