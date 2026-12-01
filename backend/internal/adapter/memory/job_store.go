// Package memory keeps jobs and results in process memory.
package memory

import (
	"context"
	"sync"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

// JobStore is the in-memory port.JobStore. Expiry is checked on read and purged on Create.
type JobStore struct {
	mu    sync.Mutex
	clock port.Clock
	jobs  map[domain.JobID]*jobEntry
}

var _ port.JobStore = (*JobStore)(nil)

func NewJobStore(clock port.Clock) *JobStore {
	return &JobStore{clock: clock, jobs: map[domain.JobID]*jobEntry{}}
}

func (s *JobStore) Create(job domain.Job) {
	s.mu.Lock()
	defer s.mu.Unlock()
	for id, e := range s.jobs {
		if s.expired(e) {
			e.removeAll()
			delete(s.jobs, id)
		}
	}
	s.jobs[job.ID] = &jobEntry{job: job, subs: map[*subscriber]struct{}{}}
}

func (s *JobStore) Get(id domain.JobID) (domain.Job, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	e, err := s.live(id)
	if err != nil {
		return domain.Job{}, err
	}
	return e.job, nil
}

func (s *JobStore) Append(id domain.JobID, event domain.JobEvent) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	e, ok := s.jobs[id]
	if !ok {
		return domain.ErrJobNotFound
	}
	if e.job.Status.IsTerminal() {
		return nil
	}
	e.job.Status, e.job.Stage, e.job.Count, e.job.Total = domain.JobStatusRunning, event.Stage, event.Count, event.Total
	e.publish(event)
	return nil
}

func (s *JobStore) Finish(id domain.JobID, status domain.JobStatus, event domain.JobEvent) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	e, ok := s.jobs[id]
	if !ok {
		return domain.ErrJobNotFound
	}
	if e.job.Status.IsTerminal() {
		return nil
	}
	e.job.Status, e.job.Result, e.job.Failure = status, event.Result, event.Failure
	e.publish(event)
	e.removeAll()
	return nil
}

func (s *JobStore) Subscribe(ctx context.Context, id domain.JobID, afterSeq int) (<-chan domain.JobEvent, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	e, err := s.live(id)
	if err != nil {
		return nil, err
	}
	backlog := e.events[min(max(afterSeq, 0), len(e.events)):]
	sub := &subscriber{ch: make(chan domain.JobEvent, len(backlog)+constants.SubscriberBuffer), done: make(chan struct{})}
	for _, event := range backlog {
		sub.ch <- event
	}
	if e.job.Status.IsTerminal() {
		close(sub.ch)
		return sub.ch, nil
	}
	e.subs[sub] = struct{}{}
	go func() {
		select {
		case <-ctx.Done():
			s.mu.Lock()
			e.remove(sub)
			s.mu.Unlock()
		case <-sub.done:
		}
	}()
	return sub.ch, nil
}

func (s *JobStore) live(id domain.JobID) (*jobEntry, error) {
	e, ok := s.jobs[id]
	if !ok || s.expired(e) {
		return nil, domain.ErrJobNotFound
	}
	return e, nil
}

func (s *JobStore) expired(e *jobEntry) bool {
	return s.clock.Now().Sub(e.job.CreatedAt) > constants.JobRetention
}
