package httpapi_test

import (
	"errors"
	"net/http"
	"testing"
	"time"

	"repowrapped/internal/domain"
)

// mapped serves a contributors call whose provider fails with err.
func mapped(t *testing.T, fail func(a *api) error) (code int, problem domain.ErrorCode, retryAfter string) {
	t.Helper()
	a := newAPI(t, 1)
	a.provider.Err = fail(a)
	rec := a.do(t, http.MethodGet, contributorsPath(repoURL, ""), "")
	return rec.Code, problemCode(t, rec), rec.Header().Get("Retry-After")
}

func failWith(err error) func(*api) error { return func(*api) error { return err } }

func TestProblemMapper(t *testing.T) {
	t.Run("T-RW-GO-119 maps a missing repository to 404 repo.notFound", func(t *testing.T) {
		if status, code, _ := mapped(t, failWith(domain.ErrRepoNotFound)); status != http.StatusNotFound || code != domain.ErrorCodeRepoNotFound {
			t.Fatalf("status=%d code=%s", status, code)
		}
	})

	t.Run("T-RW-GO-120 maps refused credentials to 401 provider.authRequired", func(t *testing.T) {
		if status, code, _ := mapped(t, failWith(domain.ErrUnauthorized)); status != http.StatusUnauthorized || code != domain.ErrorCodeProviderAuthRequired {
			t.Fatalf("status=%d code=%s", status, code)
		}
	})

	t.Run("T-RW-GO-121 maps a rate limit to 429 with Retry-After from the reset time", func(t *testing.T) {
		status, code, retry := mapped(t, func(a *api) error {
			return &domain.RateLimitedError{ResetAt: a.clock.Time.Add(90 * time.Second)}
		})
		if status != http.StatusTooManyRequests || code != domain.ErrorCodeProviderRateLimited || retry != "90" {
			t.Fatalf("status=%d code=%s retry=%q", status, code, retry)
		}
	})

	t.Run("T-RW-GO-122 maps an unavailable provider to 502 and an unknown error to 500", func(t *testing.T) {
		if status, code, _ := mapped(t, failWith(domain.ErrProviderUnavailable)); status != http.StatusBadGateway || code != domain.ErrorCodeProviderUnavailable {
			t.Errorf("unavailable: status=%d code=%s", status, code)
		}
		if status, code, _ := mapped(t, failWith(errors.New("boom"))); status != http.StatusInternalServerError || code != domain.ErrorCodeServerInternal {
			t.Errorf("unknown: status=%d code=%s", status, code)
		}
	})
}
