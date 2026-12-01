package testdoubles

import (
	"context"
	"sync"

	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

// SpyJobStore is a small JobStore with the port's semantics (replay, terminal state, closing streams)
// that counts its live subscriptions.
type SpyJobStore struct {
	mu   sync.Mutex
	jobs map[domain.JobID]*spyJob
}

const spyStreamBuffer = 256

var _ port.JobStore = (*SpyJobStore)(nil)

func NewSpyJobStore() *SpyJobStore { return &SpyJobStore{jobs: map[domain.JobID]*spyJob{}} }

// Subscribers is the number of subscriptions the store still serves.
func (s *SpyJobStore) Subscribers() int {
	s.mu.Lock()
	defer s.mu.Unlock()
	n := 0
	for _, j := range s.jobs {
		n += len(j.subs)
	}
	return n
}

func (s *SpyJobStore) Create(job domain.Job) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.jobs[job.ID] = &spyJob{job: job, subs: map[chan domain.JobEvent]struct{}{}}
}

func (s *SpyJobStore) Get(id domain.JobID) (domain.Job, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	j, ok := s.jobs[id]
	if !ok {
		return domain.Job{}, domain.ErrJobNotFound
	}
	return j.job, nil
}

func (s *SpyJobStore) Append(id domain.JobID, event domain.JobEvent) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	j, ok := s.jobs[id]
	if !ok {
		return domain.ErrJobNotFound
	}
	if j.job.Status.IsTerminal() {
		return nil
	}
	j.job.Status, j.job.Stage, j.job.Count, j.job.Total = domain.JobStatusRunning, event.Stage, event.Count, event.Total
	j.publish(event)
	return nil
}

func (s *SpyJobStore) Finish(id domain.JobID, status domain.JobStatus, event domain.JobEvent) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	j, ok := s.jobs[id]
	if !ok {
		return domain.ErrJobNotFound
	}
	if j.job.Status.IsTerminal() {
		return nil
	}
	j.job.Status, j.job.Result, j.job.Failure = status, event.Result, event.Failure
	j.publish(event)
	for sub := range j.subs {
		j.drop(sub)
	}
	return nil
}

func (s *SpyJobStore) Subscribe(ctx context.Context, id domain.JobID, afterSeq int) (<-chan domain.JobEvent, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	j, ok := s.jobs[id]
	if !ok {
		return nil, domain.ErrJobNotFound
	}
	backlog := j.events[min(max(afterSeq, 0), len(j.events)):]
	ch := make(chan domain.JobEvent, len(backlog)+spyStreamBuffer)
	for _, event := range backlog {
		ch <- event
	}
	if j.job.Status.IsTerminal() {
		close(ch)
		return ch, nil
	}
	j.subs[ch] = struct{}{}
	go func() {
		<-ctx.Done()
		s.mu.Lock()
		defer s.mu.Unlock()
		j.drop(ch)
	}()
	return ch, nil
}
