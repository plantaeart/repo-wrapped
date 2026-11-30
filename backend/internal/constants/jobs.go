package constants

import "time"

// Jobs, caches and the history window read from a provider.
const (
	JobRetention              = time.Hour
	ResultCacheTTL            = 15 * time.Minute
	MaxConcurrentJobs         = 4
	SubscriberBuffer          = 64
	CapacityRetryAfterSeconds = 5
	MaxCommits                = 5000
	MaxPullRequests           = 2000
)
