package domain

import "time"

// Job is a background analysis. Stage and Count follow the last progress event; Result is set once it
// succeeded, Failure once it failed.
type Job struct {
	ID        JobID
	Request   WrappedRequest
	Status    JobStatus
	Stage     JobStage
	Count     int
	Result    *Wrapped
	Failure   *Failure
	CreatedAt time.Time
}
