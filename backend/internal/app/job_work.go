package app

import (
	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

// jobWork is everything a runner needs to execute one job. CacheKey is empty when the result must not be cached.
type jobWork struct {
	Job      domain.Job
	Provider port.RepoProvider
	Ref      domain.RepoRef
	Creds    port.Credentials
	CacheKey string
}
