package port

import "repowrapped/internal/domain"

// IDGenerator makes unguessable job ids.
type IDGenerator interface {
	NewJobID() domain.JobID
}
