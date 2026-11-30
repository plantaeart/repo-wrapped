package analysis

import "repowrapped/internal/port"

// NewDefaultRegistry lists every highlight; adding one is adding its file and one line here.
func NewDefaultRegistry(clock port.Clock) *Registry {
	return NewRegistry(clock,
		Overview{}, TopContributors{}, BusiestDay{}, LongestStreak{},
		ActivityClock{}, BiggestCommit{}, PullRequests{}, Languages{},
	)
}
