package testdoubles

import (
	"net/url"

	"repowrapped/internal/domain"
)

// FakeURLParser claims what Claim says and counts its calls.
type FakeURLParser struct {
	Claim func(u *url.URL) (domain.RepoRef, bool, error)
	Calls int
}

func (f *FakeURLParser) ParseURL(u *url.URL) (domain.RepoRef, bool, error) {
	f.Calls++
	if f.Claim == nil {
		return domain.RepoRef{}, false, nil
	}
	return f.Claim(u)
}
