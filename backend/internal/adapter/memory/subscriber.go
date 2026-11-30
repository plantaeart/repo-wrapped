package memory

import "repowrapped/internal/domain"

// subscriber is one reader of a job's log; done closes when ch does.
type subscriber struct {
	ch   chan domain.JobEvent
	done chan struct{}
}
