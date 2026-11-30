package analysis

import (
	"errors"
	"testing"
	"time"

	"repowrapped/internal/domain"
	"repowrapped/internal/testdoubles"
)

func TestPullRequests(t *testing.T) {
	t.Run("T-RW-GO-079 gives the median time to merge", func(t *testing.T) {
		h := testdoubles.NewHistory().
			MergedPullRequest("ann", day(1), 10*time.Hour).
			MergedPullRequest("ann", day(2), 2*time.Hour).
			MergedPullRequest("ann", day(3), 4*time.Hour).
			OpenPullRequest("ann", day(4))
		got := payload[domain.PullRequestsHighlight](t, PullRequests{}, h, "")
		want := domain.PullRequestsHighlight{Opened: 4, Merged: 3, MedianMergeHours: 4}
		if got != want {
			t.Errorf("got %+v, want %+v", got, want)
		}
	})

	t.Run("the median of an even count is the mean of the two middle values", func(t *testing.T) {
		h := testdoubles.NewHistory().
			MergedPullRequest("ann", day(1), 2*time.Hour).
			MergedPullRequest("ann", day(2), 4*time.Hour)
		if got := payload[domain.PullRequestsHighlight](t, PullRequests{}, h, ""); got.MedianMergeHours != 3 {
			t.Errorf("got %+v", got)
		}
	})

	t.Run("T-RW-GO-080 a user counts only their own requests", func(t *testing.T) {
		h := testdoubles.NewHistory().
			Commit("ann", day(1), 1, 1).
			MergedPullRequest("ann", day(1), 2*time.Hour).
			MergedPullRequest("bob", day(2), 8*time.Hour).
			OpenPullRequest("bob", day(3))
		got := payload[domain.PullRequestsHighlight](t, PullRequests{}, h, "ann")
		if got.Opened != 1 || got.Merged != 1 || got.MedianMergeHours != 2 {
			t.Errorf("got %+v", got)
		}
	})

	t.Run("T-RW-GO-081 each refuses on empty input", func(t *testing.T) {
		for _, s := range []HighlightStrategy{BiggestCommit{}, PullRequests{}} {
			if _, err := s.Compute(Input{}); !errors.Is(err, domain.ErrNotEnoughData) {
				t.Errorf("%s: got %v", s.Kind(), err)
			}
		}
	})
}
