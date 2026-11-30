package port

import (
	"net/url"

	"repowrapped/internal/domain"
)

// RepoURLParser lets a provider claim a URL. claimed=false means "not mine"; an error means
// "mine, but malformed".
type RepoURLParser interface {
	ParseURL(u *url.URL) (ref domain.RepoRef, claimed bool, err error)
}
