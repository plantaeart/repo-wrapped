package app

import (
	"testing"
	"time"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
)

func TestProgressThrottle(t *testing.T) {
	t.Run("T-RW-GO-208 keeps the first event, stage and total changes and the last item, drops the rest inside the interval", func(t *testing.T) {
		at := time.Date(2026, 1, 1, 0, 0, 0, 0, time.UTC)
		th := &progressThrottle{now: func() time.Time { return at }}
		type step struct {
			stage        domain.JobStage
			count, total int
			want         bool
			after        time.Duration
		}
		for i, s := range []step{
			{domain.JobStageCommits, 0, 0, true, 0},
			{domain.JobStageCommits, 0, 100, true, 0},                           // total announced
			{domain.JobStageCommits, 10, 100, false, time.Millisecond},          // inside the interval
			{domain.JobStageCommits, 20, 100, true, constants.ProgressInterval}, // interval passed
			{domain.JobStageCommits, 100, 100, true, time.Millisecond},          // reaches the total
			{domain.JobStageCommits, 5, 100, false, time.Millisecond},           // a slower worker, still inside
			{domain.JobStagePullRequests, 0, 0, true, time.Millisecond},         // stage change
		} {
			at = at.Add(s.after)
			if got := th.allow(s.stage, s.count, s.total); got != s.want {
				t.Errorf("step %d: got %v, want %v", i, got, s.want)
			}
		}
	})
}
