package domain

import (
	"strings"
	"time"
)

// Filter narrows an analysis to one contributor and/or a period [From, Until); an empty Login means the whole
// repository, a zero bound leaves that side of the period open.
type Filter struct {
	Login string    `json:"login,omitempty"`
	From  time.Time `json:"from,omitzero"`
	Until time.Time `json:"until,omitzero"`
}

func (f Filter) IsGlobal() bool { return f.Login == "" }

// HasPeriod reports whether the analysis is bounded in time.
func (f Filter) HasPeriod() bool { return !f.From.IsZero() || !f.Until.IsZero() }

// Contains reports whether t falls in [From, Until).
func (f Filter) Contains(t time.Time) bool {
	return (f.From.IsZero() || !t.Before(f.From)) && (f.Until.IsZero() || t.Before(f.Until))
}

// Matches reports whether a commit or pull request by login belongs to the analysis; logins compare case-insensitively.
func (f Filter) Matches(login string) bool {
	return f.IsGlobal() || strings.EqualFold(f.Login, login)
}
