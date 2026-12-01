package github

import (
	"bytes"
	"context"
	"errors"
	"log/slog"
	"net/http"
	"slices"
	"strings"
	"testing"
	"time"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
)

// failThenServe answers the first failures requests with fail, then the repository fixture.
func failThenServe(fake *fakeGitHub, failures int, fail func(http.ResponseWriter, map[string]any)) {
	served := 0
	body := fixture(fake.t, "repository.json")
	fake.onGraphQL("Repository", func(w http.ResponseWriter, vars map[string]any) {
		fake.mu.Lock()
		served++
		failing := served <= failures
		fake.mu.Unlock()
		if failing {
			fail(w, vars)
			return
		}
		_, _ = w.Write(body)
	})
}

func readRepository(p *Provider) error {
	_, err := p.Repository(context.Background(), testRef(), withToken())
	return err
}

func TestRetry(t *testing.T) {
	t.Run("T-RW-GO-223 a transient failure is retried and the data comes back", func(t *testing.T) {
		for name, fail := range map[string]func(http.ResponseWriter, map[string]any){
			"502":     failWith(http.StatusBadGateway, nil),
			"503":     failWith(http.StatusServiceUnavailable, nil),
			"504":     failWith(http.StatusGatewayTimeout, nil),
			"dropped": dropConnection,
		} {
			fake := newFakeGitHub(t)
			failThenServe(fake, 1, fail)
			if err := readRepository(fake.provider("")); err != nil {
				t.Errorf("%s: err = %v", name, err)
			}
			if fake.count("Repository") != 2 || len(fake.slept()) != 1 || fake.slept()[0] != constants.GitHubRetryBackoff {
				t.Errorf("%s: %d requests, waits %v", name, fake.count("Repository"), fake.slept())
			}
		}
	})

	t.Run("T-RW-GO-224 it gives up after the attempt budget, backing off exponentially or by Retry-After", func(t *testing.T) {
		fake := newFakeGitHub(t)
		fake.onGraphQL("Repository", failWith(http.StatusBadGateway, nil))
		if err := readRepository(fake.provider("")); !errors.Is(err, domain.ErrProviderUnavailable) {
			t.Fatalf("err = %v", err)
		}
		b := constants.GitHubRetryBackoff
		want := []time.Duration{b, 2 * b, 4 * b, 8 * b}
		if fake.count("Repository") != constants.GitHubMaxAttempts || !slices.Equal(fake.slept(), want) {
			t.Errorf("%d requests, waits %v", fake.count("Repository"), fake.slept())
		}

		fake = newFakeGitHub(t)
		fake.onGraphQL("Repository", failWith(http.StatusServiceUnavailable, map[string]string{constants.HeaderRetryAfter: "3"}))
		_ = readRepository(fake.provider(""))
		if want := []time.Duration{3 * time.Second, 3 * time.Second, 3 * time.Second, 3 * time.Second}; !slices.Equal(fake.slept(), want) {
			t.Errorf("retry-after: waits %v", fake.slept())
		}

		fake = newFakeGitHub(t)
		fake.onGraphQL("Repository", failWith(http.StatusServiceUnavailable, map[string]string{constants.HeaderRetryAfter: "3600"}))
		_ = readRepository(fake.provider(""))
		if slept := fake.slept(); len(slept) == 0 || slept[0] != constants.GitHubMaxRetryAfter {
			t.Errorf("huge retry-after: waits %v", slept)
		}
	})

	t.Run("T-RW-GO-225 a 401, 403, 404, 429 and 500 are answered at once, never retried", func(t *testing.T) {
		for _, status := range []int{http.StatusUnauthorized, http.StatusForbidden, http.StatusNotFound, http.StatusTooManyRequests, http.StatusInternalServerError} {
			fake := newFakeGitHub(t)
			fake.onGraphQL("Repository", failWith(status, map[string]string{headerRateLimitRemaining: "0"}))
			if err := readRepository(fake.provider("")); err == nil || fake.count("Repository") != 1 || len(fake.slept()) != 0 {
				t.Errorf("%d: err=%v requests=%d waits=%v", status, err, fake.count("Repository"), fake.slept())
			}
		}
	})

	t.Run("T-RW-GO-226 a cancelled context stops the retries at once", func(t *testing.T) {
		fake := newFakeGitHub(t)
		fake.onGraphQL("Repository", failWith(http.StatusBadGateway, nil))
		ctx, cancel := context.WithCancel(context.Background())
		defer cancel()
		p := fake.provider("")
		p.pacer.sleep = func(ctx context.Context, _ time.Duration) error {
			cancel()
			return ctx.Err()
		}
		_, err := p.Repository(ctx, testRef(), withToken())
		if !errors.Is(err, context.Canceled) || fake.count("Repository") != 1 {
			t.Fatalf("err=%v requests=%d", err, fake.count("Repository"))
		}
	})

	t.Run("T-RW-GO-227 the log tells why GitHub was unavailable and never shows the token", func(t *testing.T) {
		fake := newFakeGitHub(t)
		fake.onGraphQL("Repository", failWith(http.StatusBadGateway, nil))
		var logs bytes.Buffer
		_ = readRepository(fake.providerLogging("", slog.New(slog.NewTextHandler(&logs, nil))))
		if !strings.Contains(logs.String(), "502") || strings.Contains(logs.String(), testToken) {
			t.Errorf("log: %s", logs.String())
		}
	})

	t.Run("T-RW-GO-350 a 429 with Retry-After pauses, is retried and the data comes back", func(t *testing.T) {
		fake := newFakeGitHub(t)
		failThenServe(fake, 1, failWith(http.StatusTooManyRequests, map[string]string{constants.HeaderRetryAfter: "30"}))
		p := fake.provider("")
		if err := readRepository(p); err != nil {
			t.Fatal(err)
		}
		if want := []time.Duration{30 * time.Second}; !slices.Equal(fake.slept(), want) || fake.count("Repository") != 2 {
			t.Errorf("waits %v, %d requests", fake.slept(), fake.count("Repository"))
		}
		if p.pacer.concurrency() != constants.GitHubStartConcurrency/2 {
			t.Errorf("concurrency %d", p.pacer.concurrency())
		}
	})

	t.Run("T-RW-GO-351 a transient failure halves the concurrency once", func(t *testing.T) {
		fake := newFakeGitHub(t)
		failThenServe(fake, 1, failWith(http.StatusBadGateway, nil))
		p := fake.provider("")
		if err := readRepository(p); err != nil || p.pacer.concurrency() != constants.GitHubStartConcurrency/2 {
			t.Errorf("err=%v concurrency %d", err, p.pacer.concurrency())
		}
	})
}
