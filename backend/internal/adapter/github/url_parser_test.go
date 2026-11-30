package github

import (
	"errors"
	"net/url"
	"testing"

	"repowrapped/internal/domain"
)

func parse(t *testing.T, raw string) (domain.RepoRef, bool, error) {
	t.Helper()
	u, err := url.Parse(raw)
	if err != nil {
		t.Fatal(err)
	}
	return NewProvider(ProviderConfig{}, nil).ParseURL(u)
}

func TestParseURL(t *testing.T) {
	t.Run("T-RW-GO-031 claims a plain github.com URL", func(t *testing.T) {
		ref, claimed, err := parse(t, "https://github.com/NixOS/nixpkgs")
		if err != nil || !claimed || ref.Owner != "NixOS" || ref.Name != "nixpkgs" || ref.Provider != domain.ProviderGitHub {
			t.Fatalf("got %+v claimed=%v err=%v", ref, claimed, err)
		}
	})

	t.Run("T-RW-GO-032 every usual form gives the same reference", func(t *testing.T) {
		for _, raw := range []string{
			"http://github.com/o/r",
			"https://www.github.com/o/r",
			"https://github.com/o/r.git",
			"https://github.com/o/r/",
			"https://GitHub.COM/o/r",
		} {
			ref, claimed, err := parse(t, raw)
			if err != nil || !claimed || ref.Owner != "o" || ref.Name != "r" {
				t.Errorf("%s: got %+v claimed=%v err=%v", raw, ref, claimed, err)
			}
		}
	})

	t.Run("T-RW-GO-033 ignores the path after owner and name", func(t *testing.T) {
		for _, raw := range []string{"https://github.com/o/r/pull/3", "https://github.com/o/r/tree/main", "https://github.com/o/r/issues"} {
			ref, _, err := parse(t, raw)
			if err != nil || ref.String() != "o/r" {
				t.Errorf("%s: got %v err=%v", raw, ref, err)
			}
		}
	})

	t.Run("T-RW-GO-034 does not claim other hosts", func(t *testing.T) {
		for _, raw := range []string{"https://gitlab.com/o/r", "https://github.com.evil.test/o/r"} {
			if _, claimed, err := parse(t, raw); claimed || err != nil {
				t.Errorf("%s: claimed=%v err=%v", raw, claimed, err)
			}
		}
	})

	t.Run("T-RW-GO-035 claims a malformed github URL and fails", func(t *testing.T) {
		for _, raw := range []string{"https://github.com/o", "https://github.com/o/bad name", "https://github.com/"} {
			if _, claimed, err := parse(t, raw); !claimed || !errors.Is(err, domain.ErrInvalidURL) {
				t.Errorf("%s: claimed=%v err=%v", raw, claimed, err)
			}
		}
	})
}
