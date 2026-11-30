package domain

import "errors"

var (
	ErrJobNotFound         = errors.New("job not found")
	ErrCapacity            = errors.New("too many running jobs")
	ErrUnknownJobStatus    = errors.New("unknown job status")
	ErrUnknownJobStage     = errors.New("unknown job stage")
	ErrUnknownJobEventType = errors.New("unknown job event type")
)
