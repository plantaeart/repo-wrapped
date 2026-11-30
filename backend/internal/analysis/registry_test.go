package analysis

import (
	"errors"
	"slices"
	"strings"
	"testing"

	"repowrapped/internal/domain"
	"repowrapped/internal/testdoubles"
)

type fakeStrategy struct {
	kind domain.HighlightKind
	err  error
}

func (f fakeStrategy) Kind() domain.HighlightKind { return f.kind }

func (f fakeStrategy) Compute(Input) (domain.Highlight, error) {
	return domain.Highlight{Kind: f.kind}, f.err
}

func kinds(w domain.Wrapped) []domain.HighlightKind {
	var out []domain.HighlightKind
	for _, h := range w.Highlights {
		out = append(out, h.Kind)
	}
	return out
}

func someCommits() Input {
	return Input{AllCommits: testdoubles.NewHistory().Commit("ann", day(1), 1, 1).Commits()}
}

func TestRegistry(t *testing.T) {
	clock := testdoubles.FixedClock{Time: now()}
	newRegistry := func(s ...HighlightStrategy) *Registry { return NewRegistry(clock, s...) }

	t.Run("T-RW-GO-058 returns the highlights in kind order", func(t *testing.T) {
		r := newRegistry(
			fakeStrategy{kind: domain.HighlightKindLanguages},
			fakeStrategy{kind: domain.HighlightKindOverview},
			fakeStrategy{kind: domain.HighlightKindBusiestDay},
		)
		got, err := r.Run(someCommits(), nil)
		if err != nil {
			t.Fatal(err)
		}
		want := []domain.HighlightKind{domain.HighlightKindOverview, domain.HighlightKindBusiestDay, domain.HighlightKindLanguages}
		if !slices.Equal(kinds(got), want) {
			t.Errorf("got %v, want %v", kinds(got), want)
		}
		if !got.GeneratedAt.Equal(now()) {
			t.Errorf("GeneratedAt %v, want %v", got.GeneratedAt, now())
		}
	})

	t.Run("T-RW-GO-059 leaves out a strategy without enough data", func(t *testing.T) {
		r := newRegistry(
			fakeStrategy{kind: domain.HighlightKindOverview, err: domain.ErrNotEnoughData},
			fakeStrategy{kind: domain.HighlightKindBusiestDay},
		)
		got, err := r.Run(someCommits(), nil)
		if err != nil {
			t.Fatal(err)
		}
		if want := []domain.HighlightKind{domain.HighlightKindBusiestDay}; !slices.Equal(kinds(got), want) {
			t.Errorf("got %v, want %v", kinds(got), want)
		}
	})

	t.Run("T-RW-GO-060 stops on a failure and names its kind", func(t *testing.T) {
		boom := errors.New("boom")
		r := newRegistry(
			fakeStrategy{kind: domain.HighlightKindOverview},
			fakeStrategy{kind: domain.HighlightKindBusiestDay, err: boom},
		)
		got, err := r.Run(someCommits(), nil)
		if !errors.Is(err, boom) || !strings.Contains(err.Error(), string(domain.HighlightKindBusiestDay)) {
			t.Errorf("error %v", err)
		}
		if len(got.Highlights) != 0 {
			t.Errorf("got a Wrapped with %d highlights", len(got.Highlights))
		}
	})

	t.Run("T-RW-GO-061 flags truncated data as partial", func(t *testing.T) {
		r := newRegistry(fakeStrategy{kind: domain.HighlightKindOverview})
		for _, truncated := range []bool{true, false} {
			in := someCommits()
			in.Truncated = truncated
			got, err := r.Run(in, nil)
			if err != nil || got.Partial != truncated {
				t.Errorf("truncated=%v: partial=%v, err=%v", truncated, got.Partial, err)
			}
		}
	})

	t.Run("T-RW-GO-062 reports each finished kind in order", func(t *testing.T) {
		r := newRegistry(
			fakeStrategy{kind: domain.HighlightKindBusiestDay},
			fakeStrategy{kind: domain.HighlightKindOverview},
		)
		var seen []domain.HighlightKind
		if _, err := r.Run(someCommits(), func(k domain.HighlightKind) { seen = append(seen, k) }); err != nil {
			t.Fatal(err)
		}
		if want := []domain.HighlightKind{domain.HighlightKindOverview, domain.HighlightKindBusiestDay}; !slices.Equal(seen, want) {
			t.Errorf("got %v, want %v", seen, want)
		}
	})

	t.Run("T-RW-GO-063 fails when nothing was produced", func(t *testing.T) {
		if _, err := NewDefaultRegistry(clock).Run(Input{}, nil); !errors.Is(err, domain.ErrNotEnoughData) {
			t.Errorf("got %v", err)
		}
	})
}
