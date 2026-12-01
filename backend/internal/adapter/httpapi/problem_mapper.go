package httpapi

import (
	"errors"
	"log/slog"
	"math"
	"net/http"
	"strconv"

	"repowrapped/internal/app"
	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

// ProblemMapper turns an error into its problem+json answer: the one place that knows status codes.
type ProblemMapper struct {
	clock  port.Clock
	logger *slog.Logger
}

func NewProblemMapper(clock port.Clock, logger *slog.Logger) *ProblemMapper {
	return &ProblemMapper{clock: clock, logger: logger}
}

// Write answers err. An unexpected error is logged and shown as a generic 500.
func (m *ProblemMapper) Write(w http.ResponseWriter, err error) {
	code := app.ErrorCodeOf(err)
	detail := err.Error()
	if code == domain.ErrorCodeServerInternal {
		m.logger.Error("request failed", "err", err)
		detail = ""
	}
	if seconds, ok := m.retryAfter(code, err); ok {
		w.Header().Set(constants.HeaderRetryAfter, strconv.Itoa(seconds))
	}
	WriteProblem(w, statusOf(code), code, detail)
}

func (m *ProblemMapper) retryAfter(code domain.ErrorCode, err error) (int, bool) {
	switch code { //nolint:exhaustive // only these two codes carry Retry-After
	case domain.ErrorCodeJobCapacity:
		return constants.CapacityRetryAfterSeconds, true
	case domain.ErrorCodeProviderRateLimited:
		var limited *domain.RateLimitedError
		if errors.As(err, &limited) && !limited.ResetAt.IsZero() {
			wait := limited.ResetAt.Sub(m.clock.Now()).Seconds()
			return max(1, int(math.Ceil(wait))), true
		}
		return constants.RateLimitRetryAfterSeconds, true
	default:
		return 0, false
	}
}

func statusOf(code domain.ErrorCode) int {
	switch code {
	case domain.ErrorCodeRequestInvalidBody:
		return http.StatusBadRequest
	case domain.ErrorCodeProviderAuthRequired:
		return http.StatusUnauthorized
	case domain.ErrorCodeRouteNotFound, domain.ErrorCodeRepoNotFound, domain.ErrorCodeContributorNotFound, domain.ErrorCodeJobNotFound:
		return http.StatusNotFound
	case domain.ErrorCodeMethodNotAllowed:
		return http.StatusMethodNotAllowed
	case domain.ErrorCodeRequestTooLarge:
		return http.StatusRequestEntityTooLarge
	case domain.ErrorCodeRepoURLInvalid, domain.ErrorCodeRepoURLUnsupported, domain.ErrorCodeRequestInvalidLogin, domain.ErrorCodeRequestInvalidPeriod, domain.ErrorCodeWrappedEmpty:
		return http.StatusUnprocessableEntity
	case domain.ErrorCodeProviderRateLimited:
		return http.StatusTooManyRequests
	case domain.ErrorCodeProviderUnavailable:
		return http.StatusBadGateway
	case domain.ErrorCodeJobCapacity:
		return http.StatusServiceUnavailable
	case domain.ErrorCodeServerInternal:
		return http.StatusInternalServerError
	default:
		return http.StatusInternalServerError
	}
}
