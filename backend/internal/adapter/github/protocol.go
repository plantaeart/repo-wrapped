package github

// Wire vocabulary of the GitHub API; nothing outside this package needs it.
const (
	authScheme               = "Bearer "
	headerAuthorization      = "Authorization"
	headerAccept             = "Accept"
	headerRateLimitRemaining = "X-RateLimit-Remaining"
	headerRateLimitReset     = "X-RateLimit-Reset"
	acceptGitHubJSON         = "application/vnd.github+json"
	rateLimitExhausted       = "0"

	errorTypeNotFound    = "NOT_FOUND"
	errorTypeRateLimited = "RATE_LIMITED"

	stateOpen   = "OPEN"
	stateMerged = "MERGED"
	stateClosed = "CLOSED"

	decimalBase   = 10
	int64Bits     = 64
	percentFactor = 100
)
