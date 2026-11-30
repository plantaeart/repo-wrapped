package domain

import "strings"

// Filter narrows an analysis to one contributor; an empty Login means the whole repository.
type Filter struct {
	Login string `json:"login,omitempty"`
}

func (f Filter) IsGlobal() bool { return f.Login == "" }

// Matches reports whether a commit or pull request by login belongs to the analysis; logins compare case-insensitively.
func (f Filter) Matches(login string) bool {
	return f.IsGlobal() || strings.EqualFold(f.Login, login)
}
