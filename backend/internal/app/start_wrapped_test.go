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
