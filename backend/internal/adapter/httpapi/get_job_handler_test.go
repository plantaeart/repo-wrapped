package httpapi_test

import (
	"encoding/json"
	"net/http"
	"strings"
	"testing"

	"repowrapped/internal/domain"
)

func TestGetJobHandler(t *testing.T) {
	type jobBody struct {
		Status  string
		Stage   string
		Count   int
		Result  json.RawMessage
		Failure *struct{ Code string }
	}

	t.Run("T-RW-GO-126 holds the result of a succeeded job and the failure of a failed one", func(t *testing.T) {
		a := newAPI(t, 1)
		a.newJob("ok")
		a.progress(t, "ok", 7)
		a.finishWithResult(t, "ok")
		a.newJob("ko")
		a.finishWithFailure(t, "ko")

		var ok, ko jobBody
		decodeBody(t, a.do(t, http.MethodGet, "/api/v1/wrapped/ok", ""), &ok)
		decodeBody(t, a.do(t, http.MethodGet, "/api/v1/wrapped/ko", ""), &ko)
		if ok.Status != "succeeded" || ok.Stage != "commits" || ok.Count != 7 || len(ok.Result) == 0 || ok.Failure != nil {
			t.Errorf("succeeded job: %+v", ok)
		}
		if ko.Status != "failed" || ko.Failure == nil || ko.Failure.Code != string(domain.ErrorCodeRepoNotFound) || len(ko.Result) != 0 {
			t.Errorf("failed job: %+v", ko)
		}
	})

	t.Run("T-RW-GO-127 answers 404 job.notFound for an unknown id", func(t *testing.T) {
		rec := newAPI(t, 1).do(t, http.MethodGet, "/api/v1/wrapped/nope", "")
		if rec.Code != http.StatusNotFound || problemCode(t, rec) != domain.ErrorCodeJobNotFound {
			t.Fatalf("code=%d", rec.Code)
		}
	})
}

func TestJobTotalOnTheWire(t *testing.T) {
	t.Run("T-RW-GO-253 the job and its SSE event carry the total", func(t *testing.T) {
		a := newAPI(t, 1)
		a.newJob("j")
		if err := a.store.Append("j", domain.JobEvent{Type: domain.JobEventTypeProgress, Stage: domain.JobStageCommits, Count: 2, Total: 8}); err != nil {
			t.Fatal(err)
		}
		var job struct{ Count, Total int }
		decodeBody(t, a.do(t, http.MethodGet, "/api/v1/wrapped/j", ""), &job)
		if job.Count != 2 || job.Total != 8 {
			t.Errorf("job %+v", job)
		}
		a.finishWithFailure(t, "j")
		if body := a.do(t, http.MethodGet, "/api/v1/wrapped/j/events", "").Body.String(); !strings.Contains(body, `"total":8`) {
			t.Errorf("events %s", body)
		}
	})
}
