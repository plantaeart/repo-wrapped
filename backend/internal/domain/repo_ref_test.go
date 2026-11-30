package domain_test

import (
	"errors"
	"strings"
	"testing"

	"repowrapped/internal/domain"
)

func TestRepoRef(t *testing.T) {
	t.Run("T-RW-GO-018 builds a valid reference unchanged", func(t *testing.T) {
		ref, err := domain.NewRepoRef(domain.ProviderGitHub, "NixOS", "nixpkgs")
		if err != nil || ref.Owner != "NixOS" || ref.Name != "nixpkgs" {
			t.Fatalf("got %+v, %v", ref, err)
		}
	})

	t.Run("T-RW-GO-019 refuses invalid parts", func(t *testing.T) {
		cases := map[string][2]string{
			"empty name":     {"o", ""},
			"long owner":     {strings.Repeat("a", 101), "r"},
			"bad owner":      {"a/b", "r"},
			"owner over cap": {strings.Repeat("a", 40), "r"},
			"dot-dot name":   {"o", ".."},
		}
		for name, c := range cases {
			if _, err := domain.NewRepoRef(domain.ProviderGitHub, c[0], c[1]); !errors.Is(err, domain.ErrInvalidRepoRef) {
				t.Errorf("%s: got %v", name, err)
			}
		}
		if _, err := domain.NewRepoRef("gitlab", "o", "r"); !errors.Is(err, domain.ErrInvalidRepoRef) {
			t.Errorf("unknown provider: got %v", err)
		}
	})

	t.Run("T-RW-GO-020 keys differ only by case", func(t *testing.T) {
		a, _ := domain.NewRepoRef(domain.ProviderGitHub, "NixOS", "Nixpkgs")
		b, _ := domain.NewRepoRef(domain.ProviderGitHub, "nixos", "nixpkgs")
		if a.Key() != "github/nixos/nixpkgs" || b.Key() != a.Key() {
			t.Errorf("got %q and %q", a.Key(), b.Key())
		}
	})
}
