package domain_test

import (
	"errors"
	"testing"

	"repowrapped/internal/domain"
)

func TestParseJobEventType(t *testing.T) {
	t.Run("T-RW-GO-108 progress parses and an unknown name is refused", func(t *testing.T) {
		if got, err := domain.ParseJobEventType("progress"); err != nil || got != domain.JobEventTypeProgress {
			t.Fatalf("progress: %q, %v", got, err)
		}
		if _, err := domain.ParseJobEventType("other"); !errors.Is(err, domain.ErrUnknownJobEventType) {
			t.Fatalf("other: %v", err)
		}
	})
}
