package domain

import "time"

// Job is a background analysis. Result is set once it succeeded, Failure once it failed.
type Job struct {
	ID        JobID
	Request   WrappedRequest
	Status    JobStatus
	Result    *Wrapped
	Failure   *Failure
	CreatedAt time.Time
}
