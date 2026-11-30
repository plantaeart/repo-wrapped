package app_test

import (
	"net/url"
	"strings"
	"testing"

	"errors"

	"repowrapped/internal/app"
	"repowrapped/internal/domain"
	"repowrapped/internal/port"
	"repowrapped/internal/testdoubles"
)

const (
	kindA domain.Provider = "alpha"
	kindB domain.Provider = "beta"
)

// fake claims every URL on host and answers owner/name from the two path segments.
func fake(kind domain.Provider, host string) *testdoubles.FakeProvider {
	return &testdoubles.FakeProvider{Kind: kind, FakeURLParser: &testdoubles.FakeURLParser{
		Claim: func(u *url.URL) (domain.RepoRef, bool, error) {
			if u.Hostname() != host {
				return domain.RepoRef{}, false, nil
			}
			parts := strings.Split(strings.Trim(u.Path, "/"), "/")
			return domain.RepoRef{Provider: kind, Owner: parts[0], Name: parts[1]}, true, nil
		},
	}}
}

func TestProviderRegistry(t *testing.T) {
	t.Run("T-RW-GO-025 returns the claiming provider and its reference", func(t *testing.T) {
		a, b := fake(kindA, "a.test"), fake(kindB, "b.test")
		reg, err := app.NewProviderRegistry(a, b)
		if err != nil {
			t.Fatal(err)
		}
		got, ref, err := reg.Resolve("https://a.test/o/r")
		if err != nil || got != port.RepoProvider(a) || ref.Key() != "alpha/o/r" {
			t.Fatalf("got %v, %+v, %v", got, ref, err)
		}
	})

	t.Run("T-RW-GO-026 adds https when the scheme is missing", func(t *testing.T) {
		reg, _ := app.NewProviderRegistry(fake(kindA, "a.test"))
		_, want, _ := reg.Resolve("https://a.test/o/r")
		_, got, err := reg.Resolve("a.test/o/r")
		if err != nil || got != want {
			t.Fatalf("got %+v, %v; want %+v", got, err, want)
		}
	})

	t.Run("T-RW-GO-027 refuses an unclaimed URL", func(t *testing.T) {
		reg, _ := app.NewProviderRegistry(fake(kindA, "a.test"))
		if _, _, err := reg.Resolve("https://example.com/o/r"); !errors.Is(err, domain.ErrUnsupportedURL) {
			t.Fatalf("got %v", err)
		}
	})

	t.Run("T-RW-GO-028 refuses a malformed URL without calling a parser", func(t *testing.T) {
		a := fake(kindA, "a.test")
		reg, _ := app.NewProviderRegistry(a)
		inputs := []string{
			"", "   ", strings.Repeat("a", 2049), "hello", "a b", "https://a.test/o\x00/r",
			"https://", "https://user:pass@a.test/o/r", "https://localhost/o/r",
		}
		for _, in := range inputs {
			if _, _, err := reg.Resolve(in); !errors.Is(err, domain.ErrInvalidURL) {
				t.Errorf("%q: got %v", in, err)
			}
		}
		if a.Calls != 0 {
			t.Errorf("parser called %d times", a.Calls)
		}
	})

	t.Run("T-RW-GO-029 names both providers when two claim a URL", func(t *testing.T) {
		reg, _ := app.NewProviderRegistry(fake(kindA, "x.test"), fake(kindB, "x.test"))
		_, _, err := reg.Resolve("https://x.test/o/r")
		if err == nil || !strings.Contains(err.Error(), "alpha") || !strings.Contains(err.Error(), "beta") {
			t.Fatalf("got %v", err)
		}
	})

	t.Run("T-RW-GO-030 refuses two providers of the same kind", func(t *testing.T) {
		if _, err := app.NewProviderRegistry(fake(kindA, "a.test"), fake(kindA, "b.test")); err == nil {
			t.Fatal("construction succeeded")
		}
	})
}
