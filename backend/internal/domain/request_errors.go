package domain

import "errors"

var (
	ErrInvalidBody   = errors.New("invalid request body")
	ErrBodyTooLarge  = errors.New("request body too large")
	ErrInvalidLogin  = errors.New("invalid login")
	ErrInvalidPeriod = errors.New("invalid period")
)
