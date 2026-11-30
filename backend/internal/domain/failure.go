package domain

// Failure is why a job failed: a stable code and a message safe to show.
type Failure struct {
	Code    ErrorCode `json:"code"`
	Message string    `json:"message"`
}
