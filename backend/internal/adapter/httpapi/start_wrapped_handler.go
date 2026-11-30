package httpapi

import (
	"net/http"

	"repowrapped/internal/app"
	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
)

// StartWrappedHandler starts a job: 202 with its id and Location.
func StartWrappedHandler(start *app.StartWrapped, problems *ProblemMapper) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		var body StartWrappedRequestDTO
		if err := decodeJSON(w, r, &body); err != nil {
			problems.Write(w, err)
			return
		}
		id, err := start.Execute(domain.WrappedRequest{RepoURL: body.URL, Login: body.Login}, providerCredentials(r)) //nolint:contextcheck // the job outlives the request: the runner owns its context
		if err != nil {
			problems.Write(w, err)
			return
		}
		w.Header().Set(constants.HeaderLocation, constants.PathWrapped+"/"+string(id))
		WriteJSON(w, http.StatusAccepted, StartWrappedResponseDTO{ID: string(id)})
	})
}
