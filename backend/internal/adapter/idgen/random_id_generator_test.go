package idgen_test

import (
	"regexp"
	"testing"

	"repowrapped/internal/adapter/idgen"
)

func TestRandomIDGenerator(t *testing.T) {
	g := idgen.RandomIDGenerator{}
	a, b := g.NewJobID(), g.NewJobID()
	if !regexp.MustCompile("^[0-9a-f]{32}$").MatchString(string(a)) || a == b {
		t.Fatalf("ids %q, %q", a, b)
	}
}
