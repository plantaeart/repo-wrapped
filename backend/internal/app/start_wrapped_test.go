package app_test

import (
	"errors"
	"testing"
	"time"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
)

func globalRequest() domain.WrappedRequest { return domain.WrappedRequest{RepoURL: repoURL} }

func TestStartWrapped(t *testing.T) {
	t.Run("T-RW-GO-086 returns the id before the provider answers and the job is queued or running", func(t *testing.T) {
		p := stubWith(false)
		p.Gate = make(chan struct{})
		h := newHarness(t, 2, p)
		id := mustStart(t, h, globalRequest(), "")
		if got := mustGet(t, h.store, id).Status; got != domain.JobStatusQueued && got != domain.JobStatusRunning {
			t.Fatalf("status %q", got)
		}
	})

	t.Run("T-RW-GO-090 refuses a job when every slot is taken", func(t *testing.T) {
		p := stubWith(false)
		p.Gate = make(chan struct{})
		h := newHarness(t, 2, p)
		mustStart(t, h, globalRequest(), "")
		mustStart(t, h, globalRequest(), "")
		if _, err := h.start.Execute(globalRequest(), credentials("")); !errors.Is(err, domain.ErrCapacity) {
			t.Fatalf("got %v", err)
		}
	})

	t.Run("T-RW-GO-097 serves a cached result at once without calling the provider", func(t *testing.T) {
		p := stubWith(false)
		h := newHarness(t, 2, p)
		waitEnded(t, h.store, mustStart(t, h, globalRequest(), ""))
		id := mustStart(t, h, globalRequest(), "")
		job := mustGet(t, h.store, id)
		if job.Status != domain.JobStatusSucceeded || job.Result == nil || p.RepoCalls.Load() != 1 {
			t.Fatalf("status %q, result %v, provider calls %d", job.Status, job.Result, p.RepoCalls.Load())
		}
	})

	t.Run("T-RW-GO-098 analyses again once the cache time has passed", func(t *testing.T) {
		p := stubWith(false)
		h := newHarness(t, 2, p)
		waitEnded(t, h.store, mustStart(t, h, globalRequest(), ""))
		h.clock.Time = h.clock.Time.Add(constants.ResultCacheTTL + time.Second)
		waitEnded(t, h.store, mustStart(t, h, globalRequest(), ""))
		if p.RepoCalls.Load() != 2 {
			t.Fatalf("provider calls %d", p.RepoCalls.Load())
		}
	})

	t.Run("T-RW-GO-099 treats a user request as different from the global one", func(t *testing.T) {
		p := stubWith(false)
		h := newHarness(t, 2, p)
		waitEnded(t, h.store, mustStart(t, h, globalRequest(), ""))
		waitEnded(t, h.store, mustStart(t, h, domain.WrappedRequest{RepoURL: repoURL, Login: "ann"}, ""))
		if p.RepoCalls.Load() != 2 {
			t.Fatalf("provider calls %d", p.RepoCalls.Load())
		}
	})

	t.Run("T-RW-GO-100 keeps the partial flag of a cached result", func(t *testing.T) {
		p := stubWith(true)
		h := newHarness(t, 2, p)
		waitEnded(t, h.store, mustStart(t, h, globalRequest(), ""))
		job := mustGet(t, h.store, mustStart(t, h, globalRequest(), ""))
		if job.Result == nil || !job.Result.Partial {
			t.Fatalf("result %+v", job.Result)
		}
	})

	t.Run("T-RW-GO-101 never reads or writes the cache for a request with a token", func(t *testing.T) {
		p := stubWith(false)
		h := newHarness(t, 2, p)
		waitEnded(t, h.store, mustStart(t, h, globalRequest(), "secret"))
		waitEnded(t, h.store, mustStart(t, h, globalRequest(), "secret"))
		if p.RepoCalls.Load() != 2 {
			t.Fatalf("provider calls %d", p.RepoCalls.Load())
		}
		waitEnded(t, h.store, mustStart(t, h, globalRequest(), ""))
		if p.RepoCalls.Load() != 3 {
			t.Fatalf("an anonymous request found a result cached by a token request (calls %d)", p.RepoCalls.Load())
		}
	})
}

func TestStartWrappedPeriod(t *testing.T) {
	period := func(from, to int) domain.WrappedRequest {
		return domain.WrappedRequest{
			RepoURL: repoURL,
			From:    time.Date(2026, 1, from, 0, 0, 0, 0, time.UTC),
			To:      time.Date(2026, 1, to, 0, 0, 0, 0, time.UTC),
		}
	}

	t.Run("T-RW-GO-209 refuses a bad period before any job exists", func(t *testing.T) {
		h := newHarness(t, 2, stubWith(false))
		for name, req := range map[string]domain.WrappedRequest{
			"from after to": period(6, 5),
			"future to":     period(5, 11), // the harness clock is 2026-01-10
		} {
			if _, err := h.start.Execute(req, credentials("")); !errors.Is(err, domain.ErrInvalidPeriod) {
				t.Errorf("%s: got %v", name, err)
			}
		}
	})

	t.Run("T-RW-GO-210 caches per period: another period analyses again, the same one hits the cache", func(t *testing.T) {
		p := stubWith(false)
		h := newHarness(t, 2, p)
		waitEnded(t, h.store, mustStart(t, h, globalRequest(), ""))
		waitEnded(t, h.store, mustStart(t, h, period(5, 6), ""))
		if p.RepoCalls.Load() != 2 {
			t.Fatalf("provider calls %d after a new period", p.RepoCalls.Load())
		}
		waitEnded(t, h.store, mustStart(t, h, period(5, 6), ""))
		waitEnded(t, h.store, mustStart(t, h, period(5, 7), ""))
		if p.RepoCalls.Load() != 3 {
			t.Fatalf("provider calls %d, want 3", p.RepoCalls.Load())
		}
	})

	t.Run("T-RW-GO-211 asks the provider for the period's commits only, and for all pull requests", func(t *testing.T) {
		p := stubWith(false)
		h := newHarness(t, 2, p)
		waitEnded(t, h.store, mustStart(t, h, period(5, 6), "tok")) // a token request reads the provider directly
		if got := p.CommitOpts; !got.Since.Equal(time.Date(2026, 1, 5, 0, 0, 0, 0, time.UTC)) || !got.Until.Equal(time.Date(2026, 1, 7, 0, 0, 0, 0, time.UTC)) {
			t.Errorf("commit options %+v", got)
		}
		if got := p.PullOpts; !got.Since.IsZero() || !got.Until.IsZero() {
			t.Errorf("pull request options %+v", got)
		}
	})

	t.Run("T-RW-GO-212 carries the total the provider announced into the progress events", func(t *testing.T) {
		h := newHarness(t, 2, stubWith(false))
		events := waitEnded(t, h.store, mustStart(t, h, globalRequest(), ""))
		var last domain.JobEvent
		for _, e := range events {
			if e.Type == domain.JobEventTypeProgress && e.Stage == domain.JobStageCommits && e.Count > 0 {
				last = e
			}
		}
		if last.Total != 2 || last.Count != 2 {
			t.Errorf("last commits event %+v", last)
		}
	})

	t.Run("T-RW-GO-213 a period without commits fails the job as empty", func(t *testing.T) {
		h := newHarness(t, 2, stubWith(false))
		events := waitEnded(t, h.store, mustStart(t, h, period(7, 8), ""))
		last := events[len(events)-1]
		if last.Type != domain.JobEventTypeFailed || last.Failure.Code != domain.ErrorCodeWrappedEmpty {
			t.Errorf("last event %+v", last)
		}
	})
}
