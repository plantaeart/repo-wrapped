package github

import (
	"context"
	"errors"
	"testing"
	"time"

	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

func TestPullRequests(t *testing.T) {
	t.Run("T-RW-GO-045 maps the three states and only the merged one has a merge date", func(t *testing.T) {
		fake := newFakeGitHub(t)
		fake.replay("PullRequests", "pull_requests.json")
		got, err := fake.provider("").PullRequests(context.Background(), testRef(), withToken(), port.FetchOptions{})
		if err != nil || len(got.PullRequests) != 3 || got.Truncated {
			t.Fatalf("got %d truncated=%v err=%v", len(got.PullRequests), got.Truncated, err)
		}
		want := []domain.PullRequestState{domain.PullRequestStateOpen, domain.PullRequestStateClosed, domain.PullRequestStateMerged}
		for i, pr := range got.PullRequests {
			if pr.State != want[i] || (pr.MergedAt != nil) != (want[i] == domain.PullRequestStateMerged) {
				t.Errorf("pr %d: %+v", pr.Number, pr)
			}
		}
		merged := got.PullRequests[2]
		if merged.AuthorLogin != "Spaceghost" || merged.Number != 6 || !merged.MergedAt.Equal(time.Date(2012, 3, 6, 23, 6, 50, 0, time.UTC)) {
			t.Errorf("got %+v", merged)
		}
	})

	t.Run("T-RW-GO-046 stops at the limit and says it truncated", func(t *testing.T) {
		fake := newFakeGitHub(t)
		fake.onGraphQL("PullRequests", pagedAnswer(150, 100, pullRequestItem, pullRequestsWrapper))
		got, err := fake.provider("").PullRequests(context.Background(), testRef(), withToken(), port.FetchOptions{Limit: 100})
		if err != nil || len(got.PullRequests) != 100 || !got.Truncated {
			t.Fatalf("got %d truncated=%v err=%v", len(got.PullRequests), got.Truncated, err)
		}
	})
}

func TestPullRequestsUnknownState(t *testing.T) {
	fake := newFakeGitHub(t)
	fake.reply("PullRequests", `{"data":{"repository":{"pullRequests":{"pageInfo":{"hasNextPage":false,"endCursor":""},"nodes":[
		{"number":1,"state":"DRAFTY","createdAt":"2024-01-02T03:04:05Z","mergedAt":null,"additions":0,"deletions":0,"author":null}]}}}}`)
	_, err := fake.provider("").PullRequests(context.Background(), testRef(), withToken(), port.FetchOptions{})
	if !errors.Is(err, domain.ErrProviderUnavailable) {
		t.Fatalf("err = %v", err)
	}
}
