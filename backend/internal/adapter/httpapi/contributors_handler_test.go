package httpapi_test

import (
	"net/http"
	"net/url"
	"testing"

	"repowrapped/internal/domain"
)

func contributorsPath(repo, limit string) string {
	q := url.Values{}
	if repo != "" {
		q.Set("url", repo)
	}
	if limit != "" {
		q.Set("limit", limit)
	}
	return "/api/v1/repos/contributors?" + q.Encode()
}

func TestContributorsHandler(t *testing.T) {
	t.Run("T-RW-GO-117 lists up to limit contributors with the repository", func(t *testing.T) {
		rec := newAPI(t, 1).do(t, http.MethodGet, contributorsPath(repoURL, "3"), "")
		var body struct {
			Repo         struct{ Ref struct{ Name string } }
			Contributors []struct{ Login string }
		}
		decodeBody(t, rec, &body)
		if rec.Code != http.StatusOK || len(body.Contributors) != 3 || body.Repo.Ref.Name != "r" {
			t.Fatalf("code=%d body=%+v", rec.Code, body)
		}
	})

	t.Run("T-RW-GO-118 answers 422 for a missing or unsupported url", func(t *testing.T) {
		a := newAPI(t, 1)
		for repo, want := range map[string]domain.ErrorCode{
			"":                        domain.ErrorCodeRepoURLInvalid,
			"https://example.com/o/r": domain.ErrorCodeRepoURLUnsupported,
		} {
			rec := a.do(t, http.MethodGet, contributorsPath(repo, ""), "")
			if rec.Code != http.StatusUnprocessableEntity || problemCode(t, rec) != want {
				t.Errorf("%q: code=%d", repo, rec.Code)
			}
		}
	})
}
