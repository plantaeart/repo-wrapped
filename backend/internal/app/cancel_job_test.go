package app_test

import (
	"context"
	"errors"
	"testing"

	"repowrapped/internal/domain"
)

func TestCancelJob(t *testing.T) {
	t.Run("T-RW-GO-093 cancels the provider's context and the job", func(t *testing.T) {
		p := stubWith(false)
		p.Gate = make(chan struct{})
		p.Entered = make(chan struct{}, 1)
		h := newHarness(t, 2, p)
		id := mustStart(t, h, globalRequest(), "")
		<-p.Entered
		if err := h.cancel.Execute(id); err != nil {
			t.Fatal(err)
		}
		if got := mustGet(t, h.store, id).Status; got != domain.JobStatusCancelled {
			t.Fatalf("status %q", got)
		}
		if err := h.runner.Shutdown(context.Background()); err != nil { // waits for the job goroutine
			t.Fatal(err)
		}
		if !errors.Is(p.CtxErr(), context.Canceled) {
			t.Fatalf("provider context error %v", p.CtxErr())
		}
	})

	t.Run("T-RW-GO-094 leaves a finished job as it is", func(t *testing.T) {
		h := newHarness(t, 2, stubWith(false))
		id := mustStart(t, h, globalRequest(), "")
		waitEnded(t, h.store, id)
		if err := h.cancel.Execute(id); err != nil {
			t.Fatal(err)
		}
		if got := mustGet(t, h.store, id).Status; got != domain.JobStatusSucceeded {
			t.Fatalf("status %q", got)
		}
	})

	t.Run("T-RW-GO-095 reports an unknown job", func(t *testing.T) {
		h := newHarness(t, 2, stubWith(false))
		if err := h.cancel.Execute("missing"); !errors.Is(err, domain.ErrJobNotFound) {
			t.Fatalf("got %v", err)
		}
	})
}
