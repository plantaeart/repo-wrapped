package app_test

import (
	"context"
	"fmt"
	"slices"
	"testing"

	"repowrapped/internal/domain"
	"repowrapped/internal/testdoubles"
)

func TestJobRunner(t *testing.T) {
	t.Run("T-RW-GO-087 lists the stages in order and ends with the result", func(t *testing.T) {
		h := newHarness(t, 2, stubWith(false))
		events := waitEnded(t, h.store, mustStart(t, h, globalRequest(), ""))
		var stages []domain.JobStage
		for _, e := range events {
			if e.Type == domain.JobEventTypeProgress && !slices.Contains(stages, e.Stage) {
				stages = append(stages, e.Stage)
			}
		}
		if !slices.Equal(stages, domain.JobStageValues()) {
			t.Fatalf("stages %v", stages)
		}
		if last := events[len(events)-1]; last.Type != domain.JobEventTypeResult {
			t.Fatalf("last event %+v", last)
		}
		t.Logf("events: %+v", events)
	})

	t.Run("T-RW-GO-088 succeeds and holds the result", func(t *testing.T) {
		h := newHarness(t, 2, stubWith(false))
		id := mustStart(t, h, globalRequest(), "")
		waitEnded(t, h.store, id)
		job := mustGet(t, h.store, id)
		if job.Status != domain.JobStatusSucceeded || job.Result == nil || len(job.Result.Highlights) == 0 {
			t.Fatalf("job %+v", job)
		}
	})

	t.Run("T-RW-GO-089 fails with the code of the error", func(t *testing.T) {
		missing := stubWith(false)
		missing.Err = fmt.Errorf("lookup: %w", domain.ErrRepoNotFound)
		empty := stubWith(false)
		empty.History.Commits = nil

		for _, tc := range []struct {
			name string
			p    *testdoubles.StubProvider
			want domain.ErrorCode
		}{{"not found", missing, domain.ErrorCodeRepoNotFound}, {"no highlight", empty, domain.ErrorCodeWrappedEmpty}} {
			h := newHarness(t, 2, tc.p)
			id := mustStart(t, h, globalRequest(), "")
			waitEnded(t, h.store, id)
			job := mustGet(t, h.store, id)
			if job.Status != domain.JobStatusFailed || job.Failure == nil || job.Failure.Code != tc.want {
				t.Errorf("%s: job %+v, failure %+v", tc.name, job, job.Failure)
			}
		}
	})

	t.Run("T-RW-GO-092 stays succeeded when a cancel and an error come later", func(t *testing.T) {
		h := newHarness(t, 2, stubWith(false))
		id := mustStart(t, h, globalRequest(), "")
		waitEnded(t, h.store, id)
		_ = h.store.Finish(id, domain.JobStatusCancelled, domain.JobEvent{Type: domain.JobEventTypeCancelled})
		_ = h.store.Finish(id, domain.JobStatusFailed, domain.JobEvent{Type: domain.JobEventTypeFailed})
		if got := mustGet(t, h.store, id).Status; got != domain.JobStatusSucceeded {
			t.Fatalf("status %q", got)
		}
	})

	t.Run("T-RW-GO-096 shutdown cancels every running job and waits for them", func(t *testing.T) {
		p := stubWith(false)
		p.Gate = make(chan struct{})
		p.Entered = make(chan struct{}, 2)
		h := newHarness(t, 2, p)
		ids := []domain.JobID{mustStart(t, h, globalRequest(), ""), mustStart(t, h, globalRequest(), "")}
		<-p.Entered
		<-p.Entered
		if err := h.runner.Shutdown(context.Background()); err != nil {
			t.Fatal(err)
		}
		for _, id := range ids {
			if got := mustGet(t, h.store, id).Status; got != domain.JobStatusCancelled {
				t.Errorf("job %s is %q", id, got)
			}
		}
		if p.CtxErr() == nil {
			t.Error("the provider never saw a cancelled context")
		}
	})
}
