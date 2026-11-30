package testdoubles

import "repowrapped/internal/domain"

type spyJob struct {
	job    domain.Job
	events []domain.JobEvent
	subs   map[chan domain.JobEvent]struct{}
}

func (j *spyJob) publish(event domain.JobEvent) {
	event.Seq = len(j.events) + 1
	j.events = append(j.events, event)
	for sub := range j.subs {
		sub <- event
	}
}

// drop closes a subscription once.
func (j *spyJob) drop(sub chan domain.JobEvent) {
	if _, ok := j.subs[sub]; ok {
		delete(j.subs, sub)
		close(sub)
	}
}
