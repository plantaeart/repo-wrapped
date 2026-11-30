package httpapi

import (
	"net/http"

	"repowrapped/internal/app"
	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
)

// CancelJobHandler stops a job: 204 whether it was running or already ended.
func CancelJobHandler(cancel *app.CancelJob, problems *ProblemMapper) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if err := cancel.Execute(domain.JobID(r.PathValue(constants.PathParamID))); err != nil {
			problems.Write(w, err)
			return
		}
		w.WriteHeader(http.StatusNoContent)
	})
}
