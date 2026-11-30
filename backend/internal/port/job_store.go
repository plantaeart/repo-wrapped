package port

import (
	"context"

	"repowrapped/internal/domain"
)

// JobStore keeps jobs and their event logs. A job reaches one terminal state and never leaves it.
type JobStore interface {
	Create(job domain.Job)
	// Get returns ErrJobNotFound for an unknown or expired job.
	Get(id domain.JobID) (domain.Job, error)
	// Append logs a progress event; the first one moves a queued job to running. Ignored once the job ended.
	Append(id domain.JobID, event domain.JobEvent) error
	// Finish ends the job with status and logs the terminal event, unless it already ended (then nothing changes).
	Finish(id domain.JobID, status domain.JobStatus, event domain.JobEvent) error
	// Subscribe replays the events after afterSeq then streams new ones; the channel closes after the terminal event,
	// when ctx ends, or when the subscriber falls too far behind.
	Subscribe(ctx context.Context, id domain.JobID, afterSeq int) (<-chan domain.JobEvent, error)
}
