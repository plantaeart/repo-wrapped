package domain

import "fmt"

// JobEventType names an event of a job's log; the last three end the log.
type JobEventType string

const (
	JobEventTypeProgress  JobEventType = "progress"
	JobEventTypeResult    JobEventType = "result"
	JobEventTypeFailed    JobEventType = "failed"
	JobEventTypeCancelled JobEventType = "cancelled"
)

// JobEventTypeValues lists every JobEventType.
func JobEventTypeValues() []JobEventType {
	return []JobEventType{JobEventTypeProgress, JobEventTypeResult, JobEventTypeFailed, JobEventTypeCancelled}
}

// ParseJobEventType returns the JobEventType spelled exactly s, or ErrUnknownJobEventType.
func ParseJobEventType(s string) (JobEventType, error) {
	for _, v := range JobEventTypeValues() {
		if string(v) == s {
			return v, nil
		}
	}
	return "", fmt.Errorf("%w: %q", ErrUnknownJobEventType, s)
}
