package analysis

import (
	"encoding/json"
	"strings"
	"testing"
	"time"

	"repowrapped/internal/domain"
	"repowrapped/internal/testdoubles"
)

// The frontend consumes this shape: {kind, data} highlights, camelCase fields, ISO dates.
func TestWrappedJSONShape(t *testing.T) {
	h := testdoubles.NewHistory().
		Commit("ann", day(1), 10, 2).Headline("first").
		Commit("bob", day(2), 5, 1).
		MergedPullRequest("ann", day(1), 3*time.Hour)
	ref, err := domain.NewRepoRef(domain.ProviderGitHub, "octo", "repo")
	if err != nil {
		t.Fatal(err)
	}
	got, err := NewDefaultRegistry(testdoubles.FixedClock{Time: now()}).Run(Input{
		Repo:         domain.Repository{Ref: ref, CreatedAt: now().AddDate(0, 0, -10)},
		AllCommits:   h.Commits(),
		PullRequests: h.PullRequests(),
		Languages:    []domain.LanguageShare{{Name: "Go", Bytes: 1, Percent: 100}},
	}, nil)
	if err != nil {
		t.Fatal(err)
	}
	out, err := json.MarshalIndent(got, "", "  ")
	if err != nil {
		t.Fatal(err)
	}
	t.Log("\n" + string(out))
	for _, want := range []string{`"kind": "overview"`, `"data": {`, `"firstCommitAt": "2026-01-01T12:00:00Z"`, `"generatedAt"`, `"medianMergeHours": 3`, `"defaultBranch"`} {
		if !strings.Contains(string(out), want) {
			t.Errorf("missing %s", want)
		}
	}
}
