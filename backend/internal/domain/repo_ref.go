package domain

import (
	"fmt"
	"strings"
)

// RepoRef identifies a repository on a provider.
type RepoRef struct {
	Provider Provider `json:"provider"`
	Owner    string   `json:"owner"`
	Name     string   `json:"name"`
}

// NewRepoRef validates its parts once; nothing downstream re-checks them.
func NewRepoRef(provider Provider, owner, name string) (RepoRef, error) {
	if _, err := ParseProvider(string(provider)); err != nil {
		return RepoRef{}, fmt.Errorf("%w: %w", ErrInvalidRepoRef, err)
	}
	if !validPart(owner, maxOwnerLength) {
		return RepoRef{}, fmt.Errorf("%w: owner %q", ErrInvalidRepoRef, owner)
	}
	if !validPart(name, maxNameLength) {
		return RepoRef{}, fmt.Errorf("%w: name %q", ErrInvalidRepoRef, name)
	}
	return RepoRef{Provider: provider, Owner: owner, Name: name}, nil
}

// Key is the lowercase identity used by caches and jobs: provider/owner/name.
func (r RepoRef) Key() string {
	return strings.ToLower(string(r.Provider) + "/" + r.Owner + "/" + r.Name)
}

// String is the display form: owner/name.
func (r RepoRef) String() string { return r.Owner + "/" + r.Name }

func validPart(s string, limit int) bool {
	if s == "" || s == "." || s == ".." || len(s) > limit {
		return false
	}
	for _, c := range s {
		ok := c >= 'a' && c <= 'z' || c >= 'A' && c <= 'Z' || c >= '0' && c <= '9' || c == '.' || c == '_' || c == '-'
		if !ok {
			return false
		}
	}
	return true
}
