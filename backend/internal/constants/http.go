package constants

// HTTP paths, header names and content types.
const (
	APIPrefix     = "/api/v1"
	APIPathPrefix = "/api/"
	PathHealth    = APIPrefix + "/health"

	PathWrapped       = APIPrefix + "/wrapped"
	PathWrappedByID   = PathWrapped + "/{" + PathParamID + "}"
	PathWrappedEvents = PathWrappedByID + "/events"
	PathContributors  = APIPrefix + "/repos/contributors"

	PathParamID = "id"
	QueryURL    = "url"
	QueryLimit  = "limit"

	HeaderContentType   = "Content-Type"
	HeaderRequestID     = "X-Request-Id"
	HeaderAllow         = "Allow"
	HeaderRetryAfter    = "Retry-After"
	HeaderProviderToken = "X-Provider-Token"
	HeaderLocation      = "Location"
	HeaderCacheControl  = "Cache-Control"
	HeaderLastEventID   = "Last-Event-ID"

	CacheControlNoCache   = "no-cache"
	CacheControlImmutable = "public, max-age=31536000, immutable"
	AssetsPrefix          = "/assets/"

	ContentTypeJSON    = "application/json"
	ContentTypeProblem = "application/problem+json"
	ContentTypeSSE     = "text/event-stream"

	ProblemTypeBlank = "about:blank"
	HealthStatusOK   = "ok"
)
