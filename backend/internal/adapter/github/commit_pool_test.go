package github

import (
	"context"
	"fmt"
	"net/http"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"repowrapped/internal/constants"
	"repowrapped/internal/port"
)

func TestCommitPool(t *testing.T) {
	t.Run("T-RW-GO-340 a window that never answers does not hold the others back", func(t *testing.T) {
		fake := newFakeGitHub(t)
		const commits = 8000
		h := hourlyHistory(commits, newestCommit())
		fake.serveHistory(h)
		end := newestCommit().Add(time.Hour)
		opts := port.FetchOptions{Until: end}
		p := fake.provider("")
		plan, err := p.planCommitWindows(context.Background(), testToken, testRef(), opts, newRateBudget())
		if err != nil || len(plan.windows) < 3*constants.GitHubStartConcurrency {
			t.Fatalf("%d windows, err=%v", len(plan.windows), err)
		}

		var (
			mu      sync.Mutex
			started = map[string]bool{}
			release = make(chan struct{})
			once    sync.Once
		)
		newestUntil := end.Add(-time.Second).Format(time.RFC3339)
		fake.onGraphQL("Commits", func(w http.ResponseWriter, vars map[string]any) {
			if vars["until"] == newestUntil {
				select {
				case <-release:
				case <-time.After(20 * time.Second):
					w.WriteHeader(http.StatusInternalServerError)
					return
				}
			} else {
				mu.Lock()
				started[fmt.Sprint(vars["since"])] = true
				if len(started) == len(plan.windows)-1 {
					once.Do(func() { close(release) })
				}
				mu.Unlock()
			}
			h.commits(w, vars)
		})
		got, err := p.Commits(context.Background(), testRef(), withToken(), opts)
		if err != nil || len(got.Commits) != commits || got.Truncated {
			t.Fatalf("got %d truncated=%v err=%v", len(got.Commits), got.Truncated, err)
		}
	})

	t.Run("T-RW-GO-343 points that buy fewer commits than the period holds give the newest ones, truncated, no error", func(t *testing.T) {
		read := func(remaining, limit int) (history []string, totals, pages []int, truncated bool) {
			fake := newFakeGitHub(t)
			h := hourlyHistory(1000, newestCommit())
			h.remaining = func() int { return remaining }
			fake.serveHistory(h)
			var mu sync.Mutex
			got, err := fake.provider("").Commits(context.Background(), testRef(), withToken(), port.FetchOptions{
				Limit:   limit,
				OnTotal: func(n int) { mu.Lock(); totals = append(totals, n); mu.Unlock() },
				OnPage:  func(n int) { mu.Lock(); pages = append(pages, n); mu.Unlock() },
			})
			if err != nil {
				t.Fatal(err)
			}
			for _, c := range got.Commits {
				history = append(history, c.SHA)
			}
			return history, totals, pages, got.Truncated
		}

		const pagesBought = 4
		history, totals, pages, truncated := read(constants.GitHubPointsReserve+pagesBought*constants.GitHubCommitPageCost, 0)
		const want = pagesBought * constants.GitHubCommitPageSize
		if len(history) != want || !truncated || len(totals) != 1 || totals[0] != want {
			t.Fatalf("got %d truncated=%v totals=%v", len(history), truncated, totals)
		}
		for i, sha := range history {
			if sha != shaOf(i) {
				t.Fatalf("commit %d is %s", i, sha)
			}
		}
		for i, n := range pages {
			if n > want || i > 0 && n < pages[i-1] {
				t.Fatalf("counts %v", pages)
			}
		}

		const callerLimit = 100
		if history, _, _, truncated = read(constants.GitHubPointsReserve+pagesBought, callerLimit); len(history) != callerLimit || !truncated {
			t.Errorf("a lower caller limit: got %d truncated=%v", len(history), truncated)
		}
		if history, _, _, truncated = read(constants.GitHubPointsReserve*constants.GitHubPointsReserve, 0); len(history) != 1000 || truncated {
			t.Errorf("plenty of points: got %d truncated=%v", len(history), truncated)
		}
	})

	t.Run("T-RW-GO-344 points that run low mid-read stop new windows and keep the newest ones, no gap", func(t *testing.T) {
		fake := newFakeGitHub(t)
		const commits = 8000
		h := hourlyHistory(commits, newestCommit())
		var served atomic.Int32
		h.remaining = func() int {
			if served.Load() > 0 {
				return constants.GitHubPointsReserve - 1
			}
			return constants.GitHubPointsReserve * constants.GitHubPointsReserve
		}
		fake.serveHistory(h)
		fake.onGraphQL("Commits", func(w http.ResponseWriter, vars map[string]any) {
			served.Add(1)
			h.commits(w, vars)
		})
		got, err := fake.provider("").Commits(context.Background(), testRef(), withToken(), port.FetchOptions{})
		if err != nil || !got.Truncated || len(got.Commits) == 0 || len(got.Commits) >= commits {
			t.Fatalf("got %d truncated=%v err=%v", len(got.Commits), got.Truncated, err)
		}
		for i, c := range got.Commits {
			if c.SHA != shaOf(i) {
				t.Fatalf("a gap at %d: %s", i, c.SHA)
			}
		}
	})

	t.Run("T-RW-GO-346 50000 commits are planned in windows with a count of queries in proportion, within the pool maximum", func(t *testing.T) {
		const commits = 50_000
		fake := newFakeGitHub(t)
		h := hourlyHistory(commits, newestCommit())
		var inflight, peak atomic.Int32
		fake.onGraphQL("CommitCount", func(w http.ResponseWriter, vars map[string]any) {
			n := inflight.Add(1)
			defer inflight.Add(-1)
			raise(&peak, n)
			time.Sleep(time.Millisecond)
			h.count(w, vars)
		})
		p := fake.provider("")
		plan, err := p.planCommitWindows(context.Background(), testToken, testRef(), port.FetchOptions{}, newRateBudget())
		if err != nil || plan.total != commits {
			t.Fatalf("total %d err=%v", plan.total, err)
		}
		covered := 0
		for _, w := range plan.windows {
			covered += w.count
			if w.count > constants.GitHubCommitWindowPages*constants.GitHubCommitPageSize {
				t.Errorf("window of %d commits is too big", w.count)
			}
		}
		const proportion = 3
		requests := fake.count("CommitCount")
		t.Logf("%d windows, %d count requests, peak %d in flight", len(plan.windows), requests, peak.Load())
		if covered != commits || requests > proportion*len(plan.windows) || peak.Load() > constants.GitHubMaxConcurrency {
			t.Errorf("covered %d, %d requests for %d windows, peak %d", covered, requests, len(plan.windows), peak.Load())
		}
	})

	t.Run("T-RW-GO-348 the window that reaches the limit is not read past it", func(t *testing.T) {
		fake := newFakeGitHub(t)
		fake.serveHistory(hourlyHistory(3000, newestCommit()))
		p := fake.provider("")
		const limit = 1000
		opts := port.FetchOptions{Limit: limit}
		plan, err := p.planCommitWindows(context.Background(), testToken, testRef(), opts, newRateBudget())
		if err != nil {
			t.Fatal(err)
		}
		pages := func(commits int) int {
			return (commits + constants.GitHubCommitPageSize - 1) / constants.GitHubCommitPageSize
		}
		var wanted, whole int
		for i, w := range plan.windows {
			wanted += pages(min(w.count, plan.windowLimit(i)))
			whole += pages(min(w.count, limit))
		}
		got, err := p.Commits(context.Background(), testRef(), withToken(), opts)
		if err != nil || len(got.Commits) != limit || !got.Truncated || got.Commits[limit-1].SHA != shaOf(limit-1) {
			t.Fatalf("got %d truncated=%v err=%v", len(got.Commits), got.Truncated, err)
		}
		if n := fake.count("Commits"); n != wanted || wanted >= whole {
			t.Errorf("%d page requests, %d needed, %d if every window were read whole", n, wanted, whole)
		}
	})
}
