package app_test

import (
	"context"
	"errors"
	"fmt"
	"testing"
	"time"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
	"repowrapped/internal/testdoubles"
)

const storeKey = "alpha/o/r"

// day is 09:00 UTC on the given day of January 2026.
func day(d int) time.Time { return time.Date(2026, 1, d, 9, 0, 0, 0, time.UTC) }

// commitsOn returns ann's commits on the given days, in the order given (newest first, as a provider answers).
func commitsOn(days ...int) []domain.Commit {
	commits := make([]domain.Commit, len(days))
	for i, d := range days {
		commits[i] = domain.Commit{SHA: fmt.Sprintf("c%d", d), AuthorID: "ann", AuthorLogin: "ann", AuthorName: "ann", CommittedAt: day(d), Additions: 3}
	}
	return commits
}

func shas(commits []domain.Commit) []string {
	out := make([]string, len(commits))
	for i, c := range commits {
		out[i] = c.SHA
	}
	return out
}

func stubOn(truncated bool, days ...int) *testdoubles.StubProvider {
	p := stubWith(false)
	p.History = domain.CommitHistory{Commits: commitsOn(days...), Truncated: truncated}
	return p
}

func periodDays(from, to int) domain.WrappedRequest {
	return domain.WrappedRequest{RepoURL: repoURL, From: day(from).Truncate(24 * time.Hour), To: day(to).Truncate(24 * time.Hour)}
}

// run starts a job and returns once it ended.
func run(t *testing.T, h *harness, req domain.WrappedRequest, token string) domain.Job {
	t.Helper()
	id := mustStart(t, h, req, token)
	waitEnded(t, h.store, id)
	return mustGet(t, h.store, id)
}

func mustLoad(t *testing.T, h *harness) domain.StoredHistory {
	t.Helper()
	stored, _, err := h.history.Load(context.Background(), storeKey)
	if err != nil {
		t.Fatal(err)
	}
	return stored
}

func TestCommitSource(t *testing.T) {
	t.Run("T-RW-GO-300 the first run with no period start fetches the whole history and stores it complete", func(t *testing.T) {
		p := stubOn(false, 7, 6, 5)
		h := newHarness(t, 2, p)
		job := run(t, h, domain.WrappedRequest{RepoURL: repoURL, To: day(6).Truncate(24 * time.Hour)}, "")
		if job.Status != domain.JobStatusSucceeded {
			t.Fatalf("job %+v", job)
		}
		calls := p.CommitCalls()
		if len(calls) != 1 || !calls[0].Since.IsZero() || !calls[0].Until.IsZero() || calls[0].Limit != constants.MaxCommits {
			t.Fatalf("provider calls %+v", calls)
		}
		stored := mustLoad(t, h)
		if got := shas(stored.Commits); len(got) != 3 || got[0] != "c7" || !stored.CoveredFrom.IsZero() || stored.SyncedAt.IsZero() {
			t.Fatalf("stored %+v", stored)
		}
	})

	t.Run("T-RW-GO-301 a later run fetches only since the newest stored commit and appends the new ones", func(t *testing.T) {
		p := stubOn(false, 6, 5)
		h := newHarness(t, 2, p)
		run(t, h, globalRequest(), "")
		p.History.Commits = commitsOn(8, 7, 6, 5)
		job := run(t, h, domain.WrappedRequest{RepoURL: repoURL, Login: "ann"}, "")
		if job.Status != domain.JobStatusSucceeded {
			t.Fatalf("job %+v", job)
		}
		calls := p.CommitCalls()
		if len(calls) != 2 || !calls[1].Since.Equal(day(6)) || !calls[1].Until.IsZero() {
			t.Fatalf("provider calls %+v", calls)
		}
		if got := shas(mustLoad(t, h).Commits); len(got) != 4 || got[0] != "c8" || got[3] != "c5" {
			t.Fatalf("stored %v", got)
		}
	})

	t.Run("T-RW-GO-302 a rewritten history (the newest stored commit is gone) is dropped and fetched in full", func(t *testing.T) {
		p := stubOn(false, 6, 5)
		h := newHarness(t, 2, p)
		run(t, h, globalRequest(), "")
		p.History.Commits = []domain.Commit{{SHA: "forced", AuthorID: "ann", AuthorLogin: "ann", CommittedAt: day(7)}, {SHA: "base", AuthorID: "ann", AuthorLogin: "ann", CommittedAt: day(4)}}
		job := run(t, h, domain.WrappedRequest{RepoURL: repoURL, Login: "ann"}, "")
		if job.Status != domain.JobStatusSucceeded {
			t.Fatalf("job %+v", job)
		}
		calls := p.CommitCalls()
		if len(calls) != 3 || !calls[2].Since.IsZero() {
			t.Fatalf("provider calls %+v", calls)
		}
		if got := shas(mustLoad(t, h).Commits); len(got) != 2 || got[0] != "forced" || got[1] != "base" {
			t.Fatalf("stored %v", got)
		}
	})

	t.Run("T-RW-GO-303 a request with a token never reads or writes the store", func(t *testing.T) {
		p := stubOn(false, 6, 5)
		h := newHarness(t, 2, p)
		run(t, h, periodDays(5, 5), "secret")
		if loads, writes := h.history.Calls(); loads != 0 || writes != 0 {
			t.Fatalf("empty store: loads %d, writes %d", loads, writes)
		}
		if calls := p.CommitCalls(); len(calls) != 1 || !calls[0].Since.Equal(day(5).Truncate(24*time.Hour)) {
			t.Fatalf("provider calls %+v", calls)
		}
		run(t, h, globalRequest(), "")
		loads, writes := h.history.Calls()
		run(t, h, domain.WrappedRequest{RepoURL: repoURL, Login: "ann"}, "secret")
		if l, w := h.history.Calls(); l != loads || w != writes {
			t.Fatalf("a token request touched a filled store: loads %d->%d, writes %d->%d", loads, l, writes, w)
		}
		if len(p.CommitCalls()) != 3 {
			t.Fatalf("the token request did not read the provider: %+v", p.CommitCalls())
		}
	})

	t.Run("T-RW-GO-304 a failed fetch leaves the store unchanged", func(t *testing.T) {
		p := stubOn(false, 6, 5)
		p.CommitsErr = errors.New("boom")
		h := newHarness(t, 2, p)
		if job := run(t, h, globalRequest(), ""); job.Status != domain.JobStatusFailed {
			t.Fatalf("first run %+v", job)
		}
		if _, found, _ := h.history.Load(context.Background(), storeKey); found {
			t.Fatal("a failed first fetch stored something")
		}

		p.CommitsErr = nil
		run(t, h, globalRequest(), "")
		before := mustLoad(t, h)
		p.CommitsErr = errors.New("boom")
		p.History.Commits = commitsOn(8, 6, 5)
		if job := run(t, h, domain.WrappedRequest{RepoURL: repoURL, Login: "ann"}, ""); job.Status != domain.JobStatusFailed {
			t.Fatalf("second run %+v", job)
		}
		if after := mustLoad(t, h); !after.SyncedAt.Equal(before.SyncedAt) || len(after.Commits) != len(before.Commits) {
			t.Fatalf("before %+v, after %+v", before, after)
		}
	})

	t.Run("T-RW-GO-305 a cancelled fetch leaves the store empty", func(t *testing.T) {
		p := stubOn(false, 6, 5)
		p.CommitsGate = make(chan struct{})
		h := newHarness(t, 2, p)
		id := mustStart(t, h, globalRequest(), "")
		waitFor(t, func() bool { return len(p.CommitCalls()) == 1 })
		_ = h.cancel.Execute(id)
		waitEnded(t, h.store, id)
		if got := mustGet(t, h.store, id).Status; got != domain.JobStatusCancelled {
			t.Fatalf("status %q", got)
		}
		if _, found, _ := h.history.Load(context.Background(), storeKey); found {
			t.Fatal("a cancelled fetch stored something")
		}
	})

	t.Run("T-RW-GO-306 a period starting before the coverage fetches only the missing range and moves the coverage back", func(t *testing.T) {
		p := stubOn(false, 9, 8, 7, 6, 5, 4, 3)
		h := newHarness(t, 2, p)
		run(t, h, periodDays(7, 9), "")
		job := run(t, h, periodDays(4, 5), "")
		if job.Status != domain.JobStatusSucceeded || job.Result.Partial {
			t.Fatalf("job %+v", job)
		}
		from4, from7 := day(4).Truncate(24*time.Hour), day(7).Truncate(24*time.Hour)
		calls := p.CommitCalls()
		if len(calls) != 3 || !calls[1].Since.Equal(day(9)) || !calls[2].Since.Equal(from4) || !calls[2].Until.Equal(from7) {
			t.Fatalf("provider calls %+v", calls)
		}
		stored := mustLoad(t, h)
		if got := shas(stored.Commits); len(got) != 6 || got[0] != "c9" || got[5] != "c4" || !stored.CoveredFrom.Equal(from4) {
			t.Fatalf("stored %+v", stored)
		}
	})

	t.Run("T-RW-GO-307 a truncated store with no period start cannot answer, a period inside it can and is complete", func(t *testing.T) {
		p := stubOn(true, 9, 8, 7)
		h := newHarness(t, 2, p)
		open := run(t, h, domain.WrappedRequest{RepoURL: repoURL}, "")
		if !open.Result.Partial || len(p.CommitCalls()) != 1 {
			t.Fatalf("whole history: partial %v, provider calls %+v", open.Result.Partial, p.CommitCalls())
		}
		inside := run(t, h, periodDays(8, 9), "")
		if inside.Result.Partial {
			t.Error("a period inside the stored span is complete")
		}
		calls := p.CommitCalls()
		if len(calls) != 2 || !calls[1].Since.Equal(day(9)) {
			t.Fatalf("expected one catch-up since the newest commit, got %+v", calls)
		}
		old := run(t, h, domain.WrappedRequest{RepoURL: repoURL, Login: "ann"}, "")
		if !old.Result.Partial {
			t.Error("whole history of a truncated store is partial")
		}
	})

	t.Run("T-RW-GO-308 two concurrent jobs on one repository fetch it once", func(t *testing.T) {
		p := stubOn(false, 6, 5)
		p.CommitsGate = make(chan struct{})
		h := newHarness(t, 2, p)
		first := mustStart(t, h, globalRequest(), "")
		second := mustStart(t, h, domain.WrappedRequest{RepoURL: repoURL, Login: "ann"}, "")
		waitFor(t, func() bool { return p.RepoCalls.Load() == 2 && len(p.CommitCalls()) >= 1 })
		time.Sleep(50 * time.Millisecond) // let the second job reach the lock
		close(p.CommitsGate)
		waitEnded(t, h.store, first)
		waitEnded(t, h.store, second)
		for _, id := range []domain.JobID{first, second} {
			if got := mustGet(t, h.store, id).Status; got != domain.JobStatusSucceeded {
				t.Fatalf("job %s is %q", id, got)
			}
		}
		// the second job found the first one's data: one full fetch plus one catch-up, never two full fetches
		calls := p.CommitCalls()
		if len(calls) != 2 || !calls[0].Since.IsZero() || !calls[1].Since.Equal(day(6)) {
			t.Fatalf("provider calls %+v", calls)
		}
		if got := shas(mustLoad(t, h).Commits); len(got) != 2 {
			t.Fatalf("stored %v", got)
		}
	})

	t.Run("T-RW-GO-309 a job waiting for the repository lock ends cancelled without hanging", func(t *testing.T) {
		p := stubOn(false, 6, 5)
		p.CommitsGate = make(chan struct{})
		h := newHarness(t, 2, p)
		mustStart(t, h, globalRequest(), "")
		second := mustStart(t, h, domain.WrappedRequest{RepoURL: repoURL, Login: "ann"}, "")
		waitFor(t, func() bool { return p.RepoCalls.Load() == 2 })
		time.Sleep(50 * time.Millisecond)
		_ = h.cancel.Execute(second)
		waitEnded(t, h.store, second)
		if got := mustGet(t, h.store, second).Status; got != domain.JobStatusCancelled {
			t.Fatalf("status %q", got)
		}
		close(p.CommitsGate)
	})

	t.Run("T-RW-GO-320 the first run with a period start fetches only from that start and never the whole history", func(t *testing.T) {
		p := stubOn(false, 7, 6, 5)
		h := newHarness(t, 2, p)
		job := run(t, h, periodDays(6, 6), "")
		if job.Status != domain.JobStatusSucceeded || job.Result.Partial {
			t.Fatalf("job %+v", job)
		}
		from := day(6).Truncate(24 * time.Hour)
		calls := p.CommitCalls()
		if len(calls) != 1 || !calls[0].Since.Equal(from) || !calls[0].Until.IsZero() || calls[0].Limit != constants.MaxCommits {
			t.Fatalf("provider calls %+v", calls)
		}
		stored := mustLoad(t, h)
		if got := shas(stored.Commits); len(got) != 2 || got[0] != "c7" || !stored.CoveredFrom.Equal(from) {
			t.Fatalf("stored %+v", stored)
		}
	})

	t.Run("T-RW-GO-321 a request with no period start on a period-only store reads the older range and the coverage reaches the first commit", func(t *testing.T) {
		p := stubOn(false, 9, 8, 7, 6, 5)
		h := newHarness(t, 2, p)
		run(t, h, periodDays(8, 9), "")
		job := run(t, h, globalRequest(), "")
		if job.Status != domain.JobStatusSucceeded || job.Result.Partial {
			t.Fatalf("job %+v", job)
		}
		calls := p.CommitCalls()
		if len(calls) != 3 || !calls[2].Since.IsZero() || !calls[2].Until.Equal(day(8).Truncate(24*time.Hour)) {
			t.Fatalf("provider calls %+v", calls)
		}
		stored := mustLoad(t, h)
		if got := shas(stored.Commits); len(got) != 5 || got[4] != "c5" || !stored.CoveredFrom.IsZero() {
			t.Fatalf("stored %+v", stored)
		}
	})

	t.Run("T-RW-GO-322 a period inside the coverage only catches up and is complete", func(t *testing.T) {
		p := stubOn(false, 9, 8, 7)
		h := newHarness(t, 2, p)
		run(t, h, periodDays(7, 9), "")
		job := run(t, h, periodDays(8, 9), "")
		if job.Status != domain.JobStatusSucceeded || job.Result.Partial {
			t.Fatalf("job %+v", job)
		}
		if calls := p.CommitCalls(); len(calls) != 2 || !calls[1].Since.Equal(day(9)) || !calls[1].Until.IsZero() {
			t.Fatalf("provider calls %+v", calls)
		}
	})

	t.Run("T-RW-GO-323 a store already at the cap serves a request for older commits from itself, marked partial", func(t *testing.T) {
		p := stubOn(false)
		h := newHarness(t, 2, p)
		stored := domain.StoredHistory{Commits: make([]domain.Commit, constants.MaxCommits), CoveredFrom: day(5).Truncate(24 * time.Hour), SyncedAt: day(9)}
		for i := range stored.Commits {
			stored.Commits[i] = domain.Commit{SHA: fmt.Sprintf("n%d", i), AuthorID: "ann", AuthorLogin: "ann", CommittedAt: day(9).Add(-time.Duration(i) * time.Minute)}
		}
		p.History.Commits = stored.Commits[:1]
		if err := h.history.Save(context.Background(), storeKey, stored); err != nil {
			t.Fatal(err)
		}
		job := run(t, h, periodDays(4, 9), "")
		if job.Status != domain.JobStatusSucceeded || !job.Result.Partial {
			t.Fatalf("job %+v", job)
		}
		if calls := p.CommitCalls(); len(calls) != 1 || !calls[0].Since.Equal(stored.Commits[0].CommittedAt) {
			t.Fatalf("provider calls %+v", calls)
		}
		if got := mustLoad(t, h); len(got.Commits) != constants.MaxCommits || !got.CoveredFrom.Equal(stored.CoveredFrom) {
			t.Fatalf("stored %d commits, covered from %v", len(got.Commits), got.CoveredFrom)
		}
	})

	t.Run("T-RW-GO-324 an older range cut by the cap moves the coverage only to the oldest commit read and is partial", func(t *testing.T) {
		p := stubOn(false, 9, 8)
		h := newHarness(t, 2, p)
		run(t, h, periodDays(9, 9), "")
		p.History = domain.CommitHistory{Commits: commitsOn(9, 8, 7, 6, 5), Truncated: true}
		job := run(t, h, periodDays(2, 9), "")
		if job.Status != domain.JobStatusSucceeded || !job.Result.Partial {
			t.Fatalf("job %+v", job)
		}
		stored := mustLoad(t, h)
		if got := shas(stored.Commits); len(got) != 5 || got[4] != "c5" || !stored.CoveredFrom.Equal(day(5).Add(time.Nanosecond)) {
			t.Fatalf("stored %+v", stored)
		}
	})

	t.Run("T-RW-GO-325 the commit progress never goes back when a job catches up and then reads an older range", func(t *testing.T) {
		p := stubOn(false, 9, 8, 7, 6, 5, 4)
		h := newHarness(t, 2, p)
		run(t, h, periodDays(7, 9), "")
		events := waitEnded(t, h.store, mustStart(t, h, periodDays(5, 5), ""))
		var count, total int
		for _, e := range events {
			if e.Type != domain.JobEventTypeProgress || e.Stage != domain.JobStageCommits {
				continue
			}
			if e.Count < count || e.Total < total {
				t.Fatalf("progress went back: %d/%d after %d/%d", e.Count, e.Total, count, total)
			}
			count, total = e.Count, e.Total
		}
		if count != 3 || total != 3 { // one commit to catch up, two older ones
			t.Fatalf("final progress %d/%d", count, total)
		}
	})
}

// waitFor polls cond for up to waitTimeout.
func waitFor(t *testing.T, cond func() bool) {
	t.Helper()
	deadline := time.Now().Add(waitTimeout)
	for !cond() {
		if time.Now().After(deadline) {
			t.Fatal("condition not reached in time")
		}
		time.Sleep(time.Millisecond)
	}
}
