package domain_test

import (
	"encoding/json"
	"errors"
	"slices"
	"testing"

	"repowrapped/internal/domain"
)

func TestProvider(t *testing.T) {
	t.Run("T-RW-GO-021 parses a known provider", func(t *testing.T) {
		got, err := domain.ParseProvider("github")
		if err != nil || got != domain.ProviderGitHub {
			t.Fatalf("got %q, %v", got, err)
		}
	})

	t.Run("T-RW-GO-022 refuses unknown text", func(t *testing.T) {
		for _, in := range []string{"GitHub", "", "gitlab"} {
			if _, err := domain.ParseProvider(in); !errors.Is(err, domain.ErrUnknownProvider) {
				t.Errorf("%q: got %v", in, err)
			}
		}
	})

	t.Run("T-RW-GO-023 decodes from JSON with the same rule", func(t *testing.T) {
		var p domain.Provider
		if err := json.Unmarshal([]byte(`"gitlab"`), &p); !errors.Is(err, domain.ErrUnknownProvider) {
			t.Errorf("gitlab: got %v", err)
		}
		if err := json.Unmarshal([]byte(`"github"`), &p); err != nil || p != domain.ProviderGitHub {
			t.Errorf("github: got %q, %v", p, err)
		}
	})

	t.Run("T-RW-GO-024 lists every provider in order", func(t *testing.T) {
		if got := domain.ProviderValues(); !slices.Equal(got, []domain.Provider{domain.ProviderGitHub}) {
			t.Errorf("got %v", got)
		}
	})
}
