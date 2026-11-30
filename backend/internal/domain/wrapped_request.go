package domain

import "fmt"

const maxLoginLength = 39

// WrappedRequest is what a caller asks for. The provider token travels apart from it and is never stored.
type WrappedRequest struct {
	RepoURL string
	Login   string
}

// Filter is the analysis filter the request asks for.
func (r WrappedRequest) Filter() Filter { return Filter{Login: r.Login} }

// Validate checks the login: empty (global) or letters, digits and dashes, at most 39 characters.
func (r WrappedRequest) Validate() error {
	if len(r.Login) > maxLoginLength {
		return fmt.Errorf("%w: longer than %d characters", ErrInvalidLogin, maxLoginLength)
	}
	for _, c := range r.Login {
		if !isLoginChar(c) {
			return fmt.Errorf("%w: %q", ErrInvalidLogin, r.Login)
		}
	}
	return nil
}

func isLoginChar(c rune) bool {
	return c >= 'a' && c <= 'z' || c >= 'A' && c <= 'Z' || c >= '0' && c <= '9' || c == '-'
}
