package constants

import "time"

// Jobs, caches and the history window read from a provider.
const (
	JobRetention               = time.Hour
	ResultCacheTTL             = 15 * time.Minute
	MaxConcurrentJobs          = 4
	SubscriberBuffer           = 64
	CapacityRetryAfterSeconds  = 5
	RateLimitRetryAfterSeconds = 60 // when the provider does not say when the limit resets
	MaxCommits                 = 50_000
	MaxPullRequests            = 10_000
)
