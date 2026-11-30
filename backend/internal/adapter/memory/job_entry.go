package memory

import "repowrapped/internal/domain"

type jobEntry struct {
	job    domain.Job
	events []domain.JobEvent
	subs   map[*subscriber]struct{}
}

// publish assigns the next Seq, logs the event and hands it to every subscriber; one that cannot take it is dropped.
func (e *jobEntry) publish(event domain.JobEvent) {
	event.Seq = len(e.events) + 1
	e.events = append(e.events, event)
	for sub := range e.subs {
		select {
		case sub.ch <- event:
		default:
			e.remove(sub)
		}
	}
}

// remove closes a subscriber once.
func (e *jobEntry) remove(sub *subscriber) {
	if _, ok := e.subs[sub]; ok {
		delete(e.subs, sub)
		close(sub.ch)
		close(sub.done)
	}
}

func (e *jobEntry) removeAll() {
	for sub := range e.subs {
		e.remove(sub)
	}
}
