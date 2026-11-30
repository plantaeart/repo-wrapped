package domain

import "fmt"

// JobStatus is where a job stands; the last three are terminal.
type JobStatus string

const (
	JobStatusQueued    JobStatus = "queued"
	JobStatusRunning   JobStatus = "running"
	JobStatusSucceeded JobStatus = "succeeded"
	JobStatusFailed    JobStatus = "failed"
	JobStatusCancelled JobStatus = "cancelled"
)

// JobStatusValues lists every JobStatus in lifecycle order.
func JobStatusValues() []JobStatus {
	return []JobStatus{JobStatusQueued, JobStatusRunning, JobStatusSucceeded, JobStatusFailed, JobStatusCancelled}
}

// ParseJobStatus returns the JobStatus spelled exactly s, or ErrUnknownJobStatus.
func ParseJobStatus(s string) (JobStatus, error) {
	for _, v := range JobStatusValues() {
		if string(v) == s {
			return v, nil
		}
	}
	return "", fmt.Errorf("%w: %q", ErrUnknownJobStatus, s)
}

// IsTerminal reports whether a job in this status never changes again.
func (s JobStatus) IsTerminal() bool {
	return s == JobStatusSucceeded || s == JobStatusFailed || s == JobStatusCancelled
}
