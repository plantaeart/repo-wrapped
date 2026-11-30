package github

import (
	"context"
	"errors"
	"net/http"
	"strconv"
	"strings"
	"testing"
	"time"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
)

func failWith(status int, headers map[string]string) func(http.ResponseWriter, map[string]any) {
	return func(w http.ResponseWriter, _ map[string]any) {
		for k, v := range headers {
			w.Header().Set(k, v)
		}
		w.WriteHeader(status)
	}
}

func dropConnection(w http.ResponseWriter, _ map[string]any) {
	conn, _, err := w.(http.Hijacker).Hijack()
	if err == nil {
		_ = conn.Close()
	}
}

func TestErrors(t *testing.T) {
	read := func(fake *fakeGitHub) error {
		_, err := fake.provider("").Repository(context.Background(), testRef(), withToken())
		return err
	}
	reset := time.Date(2030, 1, 2, 3, 4, 5, 0, time.UTC)
	resetHeaders := map[string]string{headerRateLimitRemaining: "0", headerRateLimitReset: strconv.FormatInt(reset.Unix(), 10)}

	t.Run("T-RW-GO-049 a GraphQL NOT_FOUND is ErrRepoNotFound", func(t *testing.T) {
		fake := newFakeGitHub(t)
		fake.reply("Repository", `{"data":{"repository":null},"errors":[{"type":"NOT_FOUND","path":["repository"],"message":"Could not resolve"}]}`)
		if err := read(fake); !errors.Is(err, domain.ErrRepoNotFound) {
			t.Fatalf("err = %v", err)
		}
	})

	t.Run("T-RW-GO-050 a 401 is ErrUnauthorized", func(t *testing.T) {
		fake := newFakeGitHub(t)
		fake.onGraphQL("Repository", failWith(http.StatusUnauthorized, nil))
		if err := read(fake); !errors.Is(err, domain.ErrUnauthorized) {
			t.Fatalf("err = %v", err)
		}
	})

	t.Run("T-RW-GO-051 an exhausted limit is ErrRateLimited with the reset time", func(t *testing.T) {
		check := func(name string, err error) {
			var limited *domain.RateLimitedError
			if !errors.Is(err, domain.ErrRateLimited) || !errors.As(err, &limited) || !limited.ResetAt.Equal(reset) {
				t.Errorf("%s: err = %v", name, err)
			}
		}
		fake := newFakeGitHub(t)
		fake.onGraphQL("Repository", failWith(http.StatusForbidden, resetHeaders))
		check("403 on graphql", read(fake))

		fake = newFakeGitHub(t) // secondary limit: no counter, only retry-after
		fake.onGraphQL("Repository", failWith(http.StatusForbidden, map[string]string{constants.HeaderRetryAfter: "30"}))
		if err := read(fake); !errors.Is(err, domain.ErrRateLimited) {
			t.Errorf("403 with retry-after: err = %v", err)
		}

		fake = newFakeGitHub(t)
		fake.onGraphQL("Repository", func(w http.ResponseWriter, _ map[string]any) {
			w.Header().Set(headerRateLimitReset, resetHeaders[headerRateLimitReset])
			_, _ = w.Write([]byte(`{"data":null,"errors":[{"type":"RATE_LIMITED","message":"limit"}]}`))
		})
		check("RATE_LIMITED type", read(fake))

		fake = newFakeGitHub(t)
		fake.rest = func(w http.ResponseWriter, _ *http.Request) {
			for k, v := range resetHeaders {
				w.Header().Set(k, v)
			}
			w.WriteHeader(http.StatusForbidden)
		}
		_, err := fake.provider("").TopContributors(context.Background(), testRef(), withToken(), 5)
		check("403 on rest", err)
	})

	t.Run("T-RW-GO-052 a 5xx and a dropped connection are ErrProviderUnavailable", func(t *testing.T) {
		fake := newFakeGitHub(t)
		fake.onGraphQL("Repository", failWith(http.StatusBadGateway, nil))
		if err := read(fake); !errors.Is(err, domain.ErrProviderUnavailable) {
			t.Errorf("502: err = %v", err)
		}
		fake = newFakeGitHub(t)
		fake.onGraphQL("Repository", dropConnection)
		if err := read(fake); !errors.Is(err, domain.ErrProviderUnavailable) {
			t.Errorf("dropped: err = %v", err)
		}
	})

	t.Run("T-RW-GO-053 an error never contains the token", func(t *testing.T) {
		handlers := map[string]func(http.ResponseWriter, map[string]any){
			"401":     failWith(http.StatusUnauthorized, nil),
			"403":     failWith(http.StatusForbidden, resetHeaders),
			"502":     failWith(http.StatusBadGateway, nil),
			"dropped": dropConnection,
		}
		for name, h := range handlers {
			fake := newFakeGitHub(t)
			fake.onGraphQL("Repository", h)
			err := read(fake)
			if err == nil || strings.Contains(err.Error(), testToken) {
				t.Errorf("%s: err = %v", name, err)
			}
		}
	})
}
