package domain_test

import (
	"errors"
	"testing"

	"repowrapped/internal/domain"
)

func TestHighlightKind(t *testing.T) {
	t.Run("T-RW-GO-064 parses a known kind and refuses an unknown one", func(t *testing.T) {
		got, err := domain.ParseHighlightKind("busiest_day")
		if err != nil || got != domain.HighlightKindBusiestDay {
			t.Fatalf("got %q, %v", got, err)
		}
		if _, err := domain.ParseHighlightKind("unknown"); !errors.Is(err, domain.ErrUnknownHighlightKind) {
			t.Fatalf("got %v", err)
		}
	})
}
