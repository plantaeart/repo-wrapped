package github

import (
	"context"
	"fmt"
	"net/http"
	"strings"
	"testing"
)

func contributorsJSON(n int) string {
	items := make([]string, n)
	for i := range items {
		items[i] = fmt.Sprintf(`{"login":"User%d","avatar_url":"https://avatars.example/%d","contributions":%d}`, i, i, 100-i)
	}
	return "[" + strings.Join(items, ",") + "]"
}

func TestTopContributors(t *testing.T) {
	serve := func(fake *fakeGitHub, body string, status int) {
		fake.rest = func(w http.ResponseWriter, _ *http.Request) {
			w.WriteHeader(status)
			_, _ = w.Write([]byte(body))
		}
	}

	t.Run("T-RW-GO-037 returns at most the limit, most active first", func(t *testing.T) {
		fake := newFakeGitHub(t)
		serve(fake, contributorsJSON(8), http.StatusOK)
		got, err := fake.provider("").TopContributors(context.Background(), testRef(), withToken(), 5)
		if err != nil || len(got) != 5 {
			t.Fatalf("got %d err=%v", len(got), err)
		}
		for i := 1; i < len(got); i++ {
			if got[i-1].Commits < got[i].Commits {
				t.Errorf("not descending: %+v", got)
			}
		}
		if path := fake.recorded()[0].Path; path != "/repos/octocat/Hello-World/contributors" {
			t.Errorf("path %q", path)
		}
	})

	t.Run("T-RW-GO-038 display name is the login and the avatar is kept", func(t *testing.T) {
		fake := newFakeGitHub(t)
		serve(fake, string(fixture(t, "contributors.json")), http.StatusOK)
		got, err := fake.provider("").TopContributors(context.Background(), testRef(), withToken(), 3)
		if err != nil || len(got) != 3 {
			t.Fatalf("got %d err=%v", len(got), err)
		}
		first := got[0]
		if first.Login != "Spaceghost" || first.DisplayName != "Spaceghost" || first.ID != "spaceghost" ||
			first.AvatarURL != "https://avatars.githubusercontent.com/u/251370?v=4" || first.Commits != 1 {
			t.Fatalf("got %+v", first)
		}
	})

	t.Run("T-RW-GO-039 an empty repository gives an empty list and no error", func(t *testing.T) {
		for name, tc := range map[string]struct {
			body   string
			status int
		}{"no content": {"", http.StatusNoContent}, "empty array": {"[]", http.StatusOK}} {
			fake := newFakeGitHub(t)
			serve(fake, tc.body, tc.status)
			got, err := fake.provider("").TopContributors(context.Background(), testRef(), withToken(), 5)
			if err != nil || len(got) != 0 {
				t.Errorf("%s: got %v err=%v", name, got, err)
			}
		}
	})
}
