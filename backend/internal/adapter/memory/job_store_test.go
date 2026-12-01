package memory_test

import (
	"context"
	"testing"
	"time"

	"errors"

	"repowrapped/internal/adapter/memory"
	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
	"repowrapped/internal/testdoubles"
)

func epoch() time.Time { return time.Date(2026, 1, 10, 12, 0, 0, 0, time.UTC) }

func progress(n int) domain.JobEvent {
	return domain.JobEvent{Type: domain.JobEventTypeProgress, Stage: domain.JobStageCommits, Count: n}
}

func TestJobStore(t *testing.T) {
	t.Run("T-RW-GO-091 reports a job read after the retention as not found", func(t *testing.T) {
		clock := &testdoubles.FixedClock{Time: epoch()}
		store := memory.NewJobStore(clock)
		store.Create(domain.Job{ID: "a", CreatedAt: epoch()})
		clock.Time = epoch().Add(constants.JobRetention + time.Second)
		if _, err := store.Get("a"); !errors.Is(err, domain.ErrJobNotFound) {
			t.Fatalf("got %v", err)
		}
	})

	t.Run("replays the events after a sequence number, then streams until the terminal one", func(t *testing.T) {
		store := memory.NewJobStore(&testdoubles.FixedClock{Time: epoch()})
		store.Create(domain.Job{ID: "a", CreatedAt: epoch(), Status: domain.JobStatusQueued})
		_ = store.Append("a", progress(1))
		_ = store.Append("a", progress(2))
		ch, err := store.Subscribe(t.Context(), "a", 1)
		if err != nil {
			t.Fatal(err)
		}
		_ = store.Append("a", progress(3))
		_ = store.Finish("a", domain.JobStatusFailed, domain.JobEvent{Type: domain.JobEventTypeFailed})
		var seqs []int
		for e := range ch {
			seqs = append(seqs, e.Seq)
		}
		if len(seqs) != 3 || seqs[0] != 2 || seqs[2] != 4 {
			t.Fatalf("seqs %v", seqs)
		}
	})

	t.Run("keeps the stage and count of the last progress event on the job", func(t *testing.T) {
		store := memory.NewJobStore(&testdoubles.FixedClock{Time: epoch()})
		store.Create(domain.Job{ID: "a", CreatedAt: epoch()})
		_ = store.Append("a", domain.JobEvent{Type: domain.JobEventTypeProgress, Stage: domain.JobStageCommits, Count: 42})
		job, _ := store.Get("a")
		if job.Stage != domain.JobStageCommits || job.Count != 42 {
			t.Fatalf("stage=%q count=%d", job.Stage, job.Count)
		}
	})

	t.Run("drops a subscriber that stops reading instead of blocking the publisher", func(t *testing.T) {
		store := memory.NewJobStore(&testdoubles.FixedClock{Time: epoch()})
		store.Create(domain.Job{ID: "a", CreatedAt: epoch()})
		ch, _ := store.Subscribe(t.Context(), "a", 0)
		for i := range constants.SubscriberBuffer + 1 {
			_ = store.Append("a", progress(i))
		}
		got := 0
		for range ch {
			got++
		}
		if got != constants.SubscriberBuffer {
			t.Fatalf("subscriber got %d events", got)
		}
	})

	t.Run("closes the stream of a subscriber whose context ends", func(t *testing.T) {
		store := memory.NewJobStore(&testdoubles.FixedClock{Time: epoch()})
		store.Create(domain.Job{ID: "a", CreatedAt: epoch()})
		ctx, cancel := context.WithCancel(t.Context())
		ch, _ := store.Subscribe(ctx, "a", 0)
		cancel()
		select {
		case _, ok := <-ch:
			if ok {
				t.Fatal("got an event")
			}
		case <-time.After(time.Second):
			t.Fatal("stream still open")
		}
	})

	t.Run("purges expired jobs when a new one is created", func(t *testing.T) {
		clock := &testdoubles.FixedClock{Time: epoch()}
		store := memory.NewJobStore(clock)
		store.Create(domain.Job{ID: "old", CreatedAt: epoch()})
		clock.Time = epoch().Add(constants.JobRetention + time.Second)
		store.Create(domain.Job{ID: "new", CreatedAt: clock.Time})
		clock.Time = epoch() // rewound: only a deleted job is still unreachable
		if _, err := store.Get("old"); !errors.Is(err, domain.ErrJobNotFound) {
			t.Fatalf("old job survived Create: %v", err)
		}
	})
}

func TestJobStoreTotal(t *testing.T) {
	t.Run("T-RW-GO-250 keeps the total of the latest progress in the job and in the replayed events", func(t *testing.T) {
		store := memory.NewJobStore(&testdoubles.FixedClock{Time: epoch()})
		store.Create(domain.Job{ID: "a", CreatedAt: epoch(), Status: domain.JobStatusQueued})
		_ = store.Append("a", domain.JobEvent{Type: domain.JobEventTypeProgress, Stage: domain.JobStageCommits, Count: 3, Total: 9})
		job, err := store.Get("a")
		if err != nil || job.Count != 3 || job.Total != 9 {
			t.Fatalf("job %+v, %v", job, err)
		}
		ch, _ := store.Subscribe(t.Context(), "a", 0)
		if e := <-ch; e.Total != 9 {
			t.Errorf("event %+v", e)
		}
	})
}
