package github

import (
	"context"
	"testing"
	"time"
)

func TestRepository(t *testing.T) {
	t.Run("T-RW-GO-036 maps every field of the recorded answer", func(t *testing.T) {
		fake := newFakeGitHub(t)
		fake.replay("Repository", "repository.json")
		repo, err := fake.provider("").Repository(context.Background(), testRef(), withToken())
		if err != nil {
			t.Fatal(err)
		}
		wantCreated := time.Date(2011, 1, 26, 19, 1, 12, 0, time.UTC)
		if repo.Ref != testRef() || repo.Description != "My first repository on GitHub!" || repo.Stars != 4077 ||
			repo.DefaultBranch != "master" || repo.URL != "https://github.com/octocat/Hello-World" || !repo.CreatedAt.Equal(wantCreated) {
			t.Fatalf("got %+v", repo)
		}
	})
}
