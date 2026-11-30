package httpapi_test

import (
	"net/http"
	"testing"

	"repowrapped/internal/domain"
)

func TestCancelJobHandler(t *testing.T) {
	t.Run("T-RW-GO-128 answers 204 for a running job and for a finished one", func(t *testing.T) {
		a := newAPI(t, 1)
		a.newJob("running")
		a.progress(t, "running", 1)
		a.newJob("done")
		a.finishWithResult(t, "done")
		for _, id := range []string{"running", "done"} {
			if rec := a.do(t, http.MethodDelete, "/api/v1/wrapped/"+id, ""); rec.Code != http.StatusNoContent {
				t.Errorf("%s: code=%d", id, rec.Code)
			}
		}
		if job, _ := a.store.Get("running"); job.Status != domain.JobStatusCancelled {
			t.Errorf("running job is %s", job.Status)
		}
	})

	t.Run("T-RW-GO-129 answers 404 job.notFound for an unknown id", func(t *testing.T) {
		rec := newAPI(t, 1).do(t, http.MethodDelete, "/api/v1/wrapped/nope", "")
		if rec.Code != http.StatusNotFound || problemCode(t, rec) != domain.ErrorCodeJobNotFound {
			t.Fatalf("code=%d", rec.Code)
		}
	})
}
