package app

import (
	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

// CancelJob stops a job; a job that already ended is left as it is.
type CancelJob struct {
	store  port.JobStore
	runner *JobRunner
}

func NewCancelJob(store port.JobStore, runner *JobRunner) *CancelJob {
	return &CancelJob{store: store, runner: runner}
}

func (c *CancelJob) Execute(id domain.JobID) error {
	job, err := c.store.Get(id)
	if err != nil {
		return err
	}
	if job.Status.IsTerminal() {
		return nil
	}
	c.runner.cancel(id)
	return c.store.Finish(id, domain.JobStatusCancelled, domain.JobEvent{Type: domain.JobEventTypeCancelled})
}
