package httpapi_test

import (
	"fmt"
	"net/http"
	"strings"
	"testing"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
)

func startBody(url, login string) string {
	return fmt.Sprintf(`{"url":%q,"login":%q}`, url, login)
}

func TestStartWrappedHandler(t *testing.T) {
	const path = "/api/v1/wrapped"

	t.Run("T-RW-GO-110 answers 202 with the job id and its Location", func(t *testing.T) {
		a := newAPI(t, 1)
		rec := a.do(t, http.MethodPost, path, startBody(repoURL, ""))
		var body struct{ ID string }
		decodeBody(t, rec, &body)
		if rec.Code != http.StatusAccepted || body.ID == "" || rec.Header().Get("Location") != path+"/"+body.ID {
			t.Fatalf("code=%d id=%q location=%q", rec.Code, body.ID, rec.Header().Get("Location"))
		}
	})

	t.Run("T-RW-GO-111 refuses a body that is not the expected JSON", func(t *testing.T) {
		a := newAPI(t, 1)
		for _, body := range []string{"nope", `{"url":1}`, `{"extra":true}`, ``, `{"url":"` + repoURL + `"} {}`} {
			rec := a.do(t, http.MethodPost, path, body)
			if rec.Code != http.StatusBadRequest || problemCode(t, rec) != domain.ErrorCodeRequestInvalidBody {
				t.Errorf("%q: code=%d", body, rec.Code)
			}
		}
	})

	t.Run("T-RW-GO-112 refuses a body over the limit", func(t *testing.T) {
		a := newAPI(t, 1)
		rec := a.do(t, http.MethodPost, path, startBody(strings.Repeat("x", 2*constants.MaxBodyBytes), ""))
		if rec.Code != http.StatusRequestEntityTooLarge || problemCode(t, rec) != domain.ErrorCodeRequestTooLarge {
			t.Fatalf("code=%d", rec.Code)
		}
	})

	t.Run("T-RW-GO-113 tells an unsupported URL from an invalid one", func(t *testing.T) {
		a := newAPI(t, 1)
		for url, want := range map[string]domain.ErrorCode{
			"https://example.com/o/r": domain.ErrorCodeRepoURLUnsupported,
			"x":                       domain.ErrorCodeRepoURLInvalid,
		} {
			rec := a.do(t, http.MethodPost, path, startBody(url, ""))
			if rec.Code != http.StatusUnprocessableEntity || problemCode(t, rec) != want {
				t.Errorf("%q: code=%d", url, rec.Code)
			}
		}
	})

	t.Run("T-RW-GO-114 refuses a login with forbidden characters or length", func(t *testing.T) {
		a := newAPI(t, 1)
		for _, login := range []string{"bad login!", strings.Repeat("a", 40)} {
			rec := a.do(t, http.MethodPost, path, startBody(repoURL, login))
			if rec.Code != http.StatusUnprocessableEntity || problemCode(t, rec) != domain.ErrorCodeRequestInvalidLogin {
				t.Errorf("%q: code=%d", login, rec.Code)
			}
		}
	})

	t.Run("T-RW-GO-115 answers 503 with Retry-After when no job slot is free", func(t *testing.T) {
		a := newAPI(t, 0)
		rec := a.do(t, http.MethodPost, path, startBody(repoURL, ""))
		if rec.Code != http.StatusServiceUnavailable || rec.Header().Get("Retry-After") == "" || problemCode(t, rec) != domain.ErrorCodeJobCapacity {
			t.Fatalf("code=%d retry=%q", rec.Code, rec.Header().Get("Retry-After"))
		}
	})

	t.Run("T-RW-GO-116 never exposes the provider token", func(t *testing.T) {
		const token = "ghp_secret_token_value"
		a := newAPI(t, 1)
		rec := a.do(t, http.MethodPost, path, startBody(repoURL, ""), constants.HeaderProviderToken, token)
		var body struct{ ID string }
		decodeBody(t, rec, &body)
		job, err := a.store.Get(domain.JobID(body.ID))
		if err != nil {
			t.Fatal(err)
		}
		seen := fmt.Sprintf("%v %+v %#v", rec.Header(), rec.Body.String(), job) + a.logs.String()
		if rec.Code != http.StatusAccepted || strings.Contains(seen, token) {
			t.Fatalf("code=%d token leaked: %s", rec.Code, seen)
		}
	})
}
