package httpapi

import (
	"net/http"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

// GetJobHandler answers the state of a job.
func GetJobHandler(store port.JobStore, problems *ProblemMapper) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		job, err := store.Get(domain.JobID(r.PathValue(constants.PathParamID)))
		if err != nil {
			problems.Write(w, err)
			return
		}
		WriteJSON(w, http.StatusOK, newJobDTO(job))
	})
}
