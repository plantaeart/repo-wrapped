package constants

import "time"

// GitHub endpoints, host names and paging.
const (
	GitHubGraphQLURL  = "https://api.github.com/graphql"
	GitHubRESTURL     = "https://api.github.com"
	GitHubHostName    = "github.com"
	GitHubWWWHostName = "www.github.com"
	GitHubPageSize    = 100

	// Commit pages are smaller than the rest: each commit carries its (costly) additions and deletions.
	GitHubCommitPageSize = 50
	// A time window of commits is split until it fits this many pages.
	GitHubCommitWindowPages = 8
	// GraphQL points one commit page costs, and the points kept for the other stages (pull requests, languages)
	// and for other jobs: a commit read never spends them.
	GitHubCommitPageCost = 1
	GitHubPointsReserve  = 300

	// Windows planned or fetched at once: the pool starts at the first number, grows by one after each run of
	// GitHubRampSuccesses finished requests up to the second, and halves (never below the third) on a transient
	// failure or a rate limit, at most once per GitHubBackoffCooldown. GitHub allows 100 concurrent requests.
	GitHubStartConcurrency = 8
	GitHubMaxConcurrency   = 16
	GitHubMinConcurrency   = 1
	GitHubRampSuccesses    = 4
	GitHubBackoffCooldown  = time.Second

	ProviderClientTimeout = 30 * time.Second
	// Without a period start the planner splits the history from January 1st of this year; commits dated
	// earlier stay in one window.
	GitHubHistoryStartYear = 1990
	// A window shorter than twice this is never split again.
	GitHubMinCommitWindow = time.Hour

	// Transient failures (502/503/504, dropped connections, timeouts) are retried with a doubling backoff; a
	// Retry-After (at most GitHubMaxRetryAfter) pauses every request instead.
	GitHubMaxAttempts   = 5
	GitHubRetryBackoff  = 500 * time.Millisecond
	GitHubMaxRetryAfter = 60 * time.Second
)
