package github

import (
	"context"
	"errors"
	"net/http"
	"slices"
	"strings"
	"sync"
	"testing"
	"time"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

const windowedCommits = 1000

func shaOf(i int) string { return "sha" + itoa(i) }

func TestCommitWindows(t *testing.T) {
	t.Run("T-RW-GO-214 the windows cover the period without gap or overlap", func(t *testing.T) {
		fake := newFakeGitHub(t)
		h := hourlyHistory(windowedCommits, newestCommit())
		fake.serveHistory(h)
		opts := port.FetchOptions{Since: h.dates[windowedCommits-1], Until: newestCommit().Add(time.Hour)}
		got, err := fake.provider("").Commits(context.Background(), testRef(), withToken(), opts)
		if err != nil || len(got.Commits) != windowedCommits || got.Truncated {
			t.Fatalf("got %d truncated=%v err=%v", len(got.Commits), got.Truncated, err)
		}
		type bounds struct{ since, until string }
		var windows []bounds
		for _, vars := range fake.variablesOf("Commits") {
			if vars["after"] == nil {
				windows = append(windows, bounds{vars["since"].(string), vars["until"].(string)})
			}
		}
		slices.SortFunc(windows, func(a, b bounds) int { return strings.Compare(a.since, b.since) })
		if len(windows) < 2 {
			t.Fatalf("one window only: %v", windows)
		}
		if windows[0].since != opts.Since.Format(time.RFC3339) || windows[len(windows)-1].until != opts.Until.Add(-time.Second).Format(time.RFC3339) {
			t.Errorf("windows do not span the period: %v", windows)
		}
		for i := 1; i < len(windows); i++ {
			prevUntil, _ := time.Parse(time.RFC3339, windows[i-1].until)
			since, _ := time.Parse(time.RFC3339, windows[i].since)
			if !since.Equal(prevUntil.Add(time.Second)) {
				t.Errorf("gap or overlap between %v and %v", windows[i-1], windows[i])
			}
		}
	})

	t.Run("T-RW-GO-215 the order and the cap survive concurrent windows", func(t *testing.T) {
		fake := newFakeGitHub(t)
		h := hourlyHistory(windowedCommits, newestCommit())
		fake.onGraphQL("CommitCount", h.count)
		fake.onGraphQL("Commits", func(w http.ResponseWriter, vars map[string]any) {
			// newer windows answer later, so the windows finish out of order
			if since, ok := vars["since"].(string); ok {
				at, _ := time.Parse(time.RFC3339, since)
				time.Sleep(time.Duration(at.Sub(h.createdAt)/time.Hour) * time.Millisecond / 10)
			}
			h.commits(w, vars)
		})
		const limit = 333
		got, err := fake.provider("").Commits(context.Background(), testRef(), withToken(), port.FetchOptions{Limit: limit})
		if err != nil || len(got.Commits) != limit || !got.Truncated {
			t.Fatalf("got %d truncated=%v err=%v", len(got.Commits), got.Truncated, err)
		}
		for i, c := range got.Commits {
			if c.SHA != shaOf(i) {
				t.Fatalf("commit %d is %s", i, c.SHA)
			}
		}
	})

	t.Run("T-RW-GO-216 one failing window fails the call and cancels the others", func(t *testing.T) {
		fake := newFakeGitHub(t)
		h := hourlyHistory(windowedCommits, newestCommit())
		fake.onGraphQL("CommitCount", h.count)
		release := make(chan struct{})
		defer close(release)
		end := newestCommit().Add(time.Hour)
		fake.onGraphQL("Commits", func(w http.ResponseWriter, vars map[string]any) {
			if vars["until"] == end.Add(-time.Second).Format(time.RFC3339) { // the newest window
				w.WriteHeader(http.StatusUnauthorized)
				return
			}
			<-release
		})
		_, err := fake.provider("").Commits(context.Background(), testRef(), withToken(), port.FetchOptions{Until: end})
		if !errors.Is(err, domain.ErrUnauthorized) {
			t.Fatalf("err = %v", err)
		}
		if n := fake.count("Commits"); n > constants.GitHubStartConcurrency {
			t.Errorf("%d window requests, the pool starts at %d", n, constants.GitHubStartConcurrency)
		}
	})

	t.Run("T-RW-GO-217 the total is reported before any commit page and the counts never exceed it", func(t *testing.T) {
		for _, tc := range []struct{ limit, wantTotal int }{{0, windowedCommits}, {300, 300}} {
			fake := newFakeGitHub(t)
			fake.serveHistory(hourlyHistory(windowedCommits, newestCommit()))
			var mu sync.Mutex
			var totals, pages []int
			var pagesBeforeTotal int
			opts := port.FetchOptions{
				Limit: tc.limit,
				OnTotal: func(n int) {
					mu.Lock()
					defer mu.Unlock()
					totals = append(totals, n)
					pagesBeforeTotal = fake.count("Commits")
				},
				OnPage: func(n int) {
					mu.Lock()
					defer mu.Unlock()
					pages = append(pages, n)
				},
			}
			if _, err := fake.provider("").Commits(context.Background(), testRef(), withToken(), opts); err != nil {
				t.Fatal(err)
			}
			if len(totals) != 1 || totals[0] != tc.wantTotal || pagesBeforeTotal != 0 {
				t.Errorf("limit %d: totals %v, %d page requests before it", tc.limit, totals, pagesBeforeTotal)
			}
			if len(pages) == 0 || pages[len(pages)-1] != tc.wantTotal {
				t.Errorf("limit %d: pages %v", tc.limit, pages)
			}
			for _, n := range pages {
				if n > tc.wantTotal {
					t.Errorf("limit %d: count %d passes the total", tc.limit, n)
				}
			}
		}
	})

	t.Run("T-RW-GO-218 only commits in [Since, Until) are returned", func(t *testing.T) {
		fake := newFakeGitHub(t)
		h := hourlyHistory(100, newestCommit())
		fake.serveHistory(h)
		opts := port.FetchOptions{Since: h.dates[50], Until: h.dates[10]} // inclusive start, exclusive end
		got, err := fake.provider("").Commits(context.Background(), testRef(), withToken(), opts)
		if err != nil || len(got.Commits) != 40 || got.Commits[0].SHA != shaOf(11) || got.Commits[39].SHA != shaOf(50) {
			t.Fatalf("got %d err=%v", len(got.Commits), err)
		}
	})

	t.Run("T-RW-GO-219 when counting is unavailable it reads one window and reports no total", func(t *testing.T) {
		fake := newFakeGitHub(t)
		h := hourlyHistory(250, newestCommit())
		fake.onGraphQL("CommitCount", failWith(http.StatusInternalServerError, nil))
		fake.onGraphQL("Commits", h.commits)
		totals := 0
		got, err := fake.provider("").Commits(context.Background(), testRef(), withToken(), port.FetchOptions{OnTotal: func(int) { totals++ }})
		if err != nil || len(got.Commits) != 250 || totals != 0 {
			t.Fatalf("got %d totals=%d err=%v", len(got.Commits), totals, err)
		}
		if n := fake.count("Commits"); n != 5 { // one sequential window, pages of 50
			t.Errorf("%d page requests", n)
		}
	})

	t.Run("T-RW-GO-220 a limit stops the planner from counting the older history", func(t *testing.T) {
		counts := func(limit int) (int, domain.CommitHistory) {
			fake := newFakeGitHub(t)
			fake.serveHistory(hourlyHistory(5000, newestCommit()))
			got, err := fake.provider("").Commits(context.Background(), testRef(), withToken(), port.FetchOptions{Limit: limit})
			if err != nil {
				t.Fatal(err)
			}
			return fake.count("CommitCount"), got
		}
		limited, got := counts(100)
		unlimited, _ := counts(0)
		if limited >= unlimited || len(got.Commits) != 100 || !got.Truncated || got.Commits[0].SHA != shaOf(0) {
			t.Fatalf("count queries %d vs %d; got %d truncated=%v", limited, unlimited, len(got.Commits), got.Truncated)
		}
	})

	t.Run("T-RW-GO-221 an empty repository has no commits and no total", func(t *testing.T) {
		fake := newFakeGitHub(t)
		fake.reply("CommitCount", `{"data":{"repository":{"createdAt":"2024-01-01T00:00:00Z","defaultBranchRef":null}}}`)
		totals := 0
		got, err := fake.provider("").Commits(context.Background(), testRef(), withToken(), port.FetchOptions{OnTotal: func(int) { totals++ }})
		if err != nil || len(got.Commits) != 0 || totals != 0 || fake.count("Commits") != 0 {
			t.Fatalf("got %d totals=%d err=%v", len(got.Commits), totals, err)
		}
	})

	t.Run("T-RW-GO-222 pull requests report their total from the first page", func(t *testing.T) {
		for _, tc := range []struct{ limit, wantTotal int }{{0, 150}, {100, 100}} {
			fake := newFakeGitHub(t)
			serve := pagedAnswer(150, 100, pullRequestItem, `{"data":{"repository":{"pullRequests":{"totalCount":150,"pageInfo":{"hasNextPage":%t,"endCursor":%q},"nodes":[%s]}}}}`)
			fake.onGraphQL("PullRequests", serve)
			var totals []int
			pagesBeforeTotal := -1
			opts := port.FetchOptions{Limit: tc.limit, OnTotal: func(n int) { totals = append(totals, n); pagesBeforeTotal = fake.count("PullRequests") }}
			if _, err := fake.provider("").PullRequests(context.Background(), testRef(), withToken(), opts); err != nil {
				t.Fatal(err)
			}
			if len(totals) != 1 || totals[0] != tc.wantTotal || pagesBeforeTotal != 1 {
				t.Errorf("limit %d: totals %v after %d requests", tc.limit, totals, pagesBeforeTotal)
			}
		}
	})
}
