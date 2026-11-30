package domain_test

import (
	"testing"

	"repowrapped/internal/domain"
)

func TestJobEnums(t *testing.T) {
	for _, v := range domain.JobStatusValues() {
		if got, err := domain.ParseJobStatus(string(v)); err != nil || got != v {
			t.Errorf("status %q: %q, %v", v, got, err)
		}
	}
	for _, v := range domain.JobStageValues() {
		if got, err := domain.ParseJobStage(string(v)); err != nil || got != v {
			t.Errorf("stage %q: %q, %v", v, got, err)
		}
	}
	for _, v := range domain.JobEventTypeValues() {
		if got, err := domain.ParseJobEventType(string(v)); err != nil || got != v {
			t.Errorf("event type %q: %q, %v", v, got, err)
		}
	}
	if _, err := domain.ParseJobStatus("nope"); err == nil {
		t.Error("unknown status accepted")
	}
	terminal := map[domain.JobStatus]bool{domain.JobStatusSucceeded: true, domain.JobStatusFailed: true, domain.JobStatusCancelled: true}
	for _, v := range domain.JobStatusValues() {
		if v.IsTerminal() != terminal[v] {
			t.Errorf("%q IsTerminal = %v", v, v.IsTerminal())
		}
	}
}
