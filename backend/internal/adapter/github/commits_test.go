package github

import (
	"context"
	"errors"
	"testing"
	"time"

	"repowrapped/internal/port"
)

func TestCommits(t *testing.T) {
	paged := func(fake *fakeGitHub, total int) {
		fake.onGraphQL("Commits", pagedAnswer(total, 100, commitItem, commitsWrapper))
	}

	t.Run("T-RW-GO-040 follows the cursor and keeps answer order", func(t *testing.T) {
		fake := newFakeGitHub(t)
		paged(fake, 250)
		got, err := fake.provider("").Commits(context.Background(), testRef(), withToken(), port.FetchOptions{})
		if err != nil || len(got.Commits) != 250 || got.Truncated {
			t.Fatalf("got %d truncated=%v err=%v", len(got.Commits), got.Truncated, err)
		}
		for i, c := range got.Commits {
			if c.SHA != "sha"+itoa(i) {
				t.Fatalf("commit %d is %s", i, c.SHA)
			}
		}
		if n := fake.count("Commits"); n != 3 {
			t.Errorf("%d pages requested", n)
		}
	})

	t.Run("T-RW-GO-041 the author is the login when linked, else the lower-case email", func(t *testing.T) {
		fake := newFakeGitHub(t)
		fake.replay("Commits", "commits.json")
		got, err := fake.provider("").Commits(context.Background(), testRef(), withToken(), port.FetchOptions{})
		if err != nil || len(got.Commits) != 3 {
			t.Fatalf("got %d err=%v", len(got.Commits), err)
		}
		first := got.Commits[0]
		wantDate := time.Date(2012, 3, 6, 23, 6, 50, 0, time.UTC)
		if first.AuthorID != "octocat" || first.AuthorLogin != "octocat" || first.Additions != 1 || first.Deletions != 1 ||
			first.SHA != "7fd1a60b01f91b314f59955a4e4d4e80d8edf11d" || !first.CommittedAt.Equal(wantDate) || first.CommittedAt.Location() != time.UTC {
			t.Fatalf("got %+v", first)
		}

		fake = newFakeGitHub(t)
		fake.reply("Commits", `{"data":{"repository":{"defaultBranchRef":{"target":{"history":{"pageInfo":{"hasNextPage":false,"endCursor":""},"nodes":[
			{"oid":"x","messageHeadline":"h","committedDate":"2024-01-02T03:04:05Z","additions":2,"deletions":3,"author":{"name":"Dev","email":"Dev@Example.com","user":null}}]}}}}}}`)
		got, err = fake.provider("").Commits(context.Background(), testRef(), withToken(), port.FetchOptions{})
		if err != nil || len(got.Commits) != 1 {
			t.Fatalf("got %d err=%v", len(got.Commits), err)
		}
		if c := got.Commits[0]; c.AuthorID != "dev@example.com" || c.AuthorLogin != "" || c.AuthorName != "Dev" {
			t.Fatalf("got %+v", c)
		}
	})

	t.Run("T-RW-GO-042 stops at the limit and says it truncated", func(t *testing.T) {
		for _, tc := range []struct {
			limit         int
			wantLen       int
			wantTruncated bool
		}{{120, 120, true}, {250, 250, false}, {100, 100, true}} {
			fake := newFakeGitHub(t)
			paged(fake, 250)
			got, err := fake.provider("").Commits(context.Background(), testRef(), withToken(), port.FetchOptions{Limit: tc.limit})
			if err != nil || len(got.Commits) != tc.wantLen || got.Truncated != tc.wantTruncated {
				t.Errorf("limit %d: got %d truncated=%v err=%v", tc.limit, len(got.Commits), got.Truncated, err)
			}
		}
	})

	t.Run("T-RW-GO-043 reports the running total after each page", func(t *testing.T) {
		fake := newFakeGitHub(t)
		paged(fake, 250)
		var seen []int
		_, err := fake.provider("").Commits(context.Background(), testRef(), withToken(), port.FetchOptions{OnPage: func(n int) { seen = append(seen, n) }})
		if err != nil || len(seen) != 3 || seen[0] != 100 || seen[1] != 200 || seen[2] != 250 {
			t.Fatalf("seen %v err=%v", seen, err)
		}
	})

	t.Run("T-RW-GO-044 a cancelled context stops before the next page", func(t *testing.T) {
		fake := newFakeGitHub(t)
		paged(fake, 250)
		ctx, cancel := context.WithCancel(context.Background())
		defer cancel()
		_, err := fake.provider("").Commits(ctx, testRef(), withToken(), port.FetchOptions{OnPage: func(int) { cancel() }})
		if !errors.Is(err, context.Canceled) {
			t.Fatalf("err = %v", err)
		}
		if n := fake.count("Commits"); n != 1 {
			t.Errorf("%d pages requested", n)
		}
	})
}
