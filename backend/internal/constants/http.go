package constants

// HTTP paths, header names and content types.
const (
	APIPrefix  = "/api/v1"
	PathHealth = APIPrefix + "/health"

	HeaderContentType   = "Content-Type"
	HeaderRequestID     = "X-Request-Id"
	HeaderAllow         = "Allow"
	HeaderRetryAfter    = "Retry-After"
	HeaderProviderToken = "X-Provider-Token"

	ContentTypeJSON    = "application/json"
	ContentTypeProblem = "application/problem+json"
	ContentTypeSSE     = "text/event-stream"

	ProblemTypeBlank = "about:blank"
	HealthStatusOK   = "ok"
)
