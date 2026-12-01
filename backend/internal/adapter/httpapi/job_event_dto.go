package httpapi

import "repowrapped/internal/domain"

// JobEventDTO is the data of one SSE event; the SSE event name is Type.
type JobEventDTO struct {
	Seq     int                 `json:"seq"`
	Type    domain.JobEventType `json:"type"`
	Stage   domain.JobStage     `json:"stage,omitempty"`
	Count   int                 `json:"count,omitempty"`
	Total   int                 `json:"total,omitempty"`
	Result  *domain.Wrapped     `json:"result,omitempty"`
	Failure *domain.Failure     `json:"failure,omitempty"`
}

func newJobEventDTO(e domain.JobEvent) JobEventDTO {
	return JobEventDTO{Seq: e.Seq, Type: e.Type, Stage: e.Stage, Count: e.Count, Total: e.Total, Result: e.Result, Failure: e.Failure}
}
