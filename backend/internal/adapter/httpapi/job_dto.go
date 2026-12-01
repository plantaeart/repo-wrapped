package httpapi

import (
	"time"

	"repowrapped/internal/domain"
)

// JobDTO is the wire shape of a job.
type JobDTO struct {
	ID        string           `json:"id"`
	Status    domain.JobStatus `json:"status"`
	Stage     domain.JobStage  `json:"stage,omitempty"`
	Count     int              `json:"count"`
	Total     int              `json:"total"`
	Result    *domain.Wrapped  `json:"result,omitempty"`
	Failure   *domain.Failure  `json:"failure,omitempty"`
	CreatedAt time.Time        `json:"createdAt"`
}

func newJobDTO(j domain.Job) JobDTO {
	return JobDTO{ID: string(j.ID), Status: j.Status, Stage: j.Stage, Count: j.Count, Total: j.Total, Result: j.Result, Failure: j.Failure, CreatedAt: j.CreatedAt}
}
