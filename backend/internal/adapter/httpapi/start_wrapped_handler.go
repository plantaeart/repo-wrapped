package httpapi

import (
	"fmt"
	"net/http"
	"time"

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
		from, to, err := parsePeriod(body)
		if err != nil {
			problems.Write(w, err)
			return
		}
		id, err := start.Execute(domain.WrappedRequest{RepoURL: body.URL, Login: body.Login, From: from, To: to}, providerCredentials(r)) //nolint:contextcheck // the job outlives the request: the runner owns its context
		if err != nil {
			problems.Write(w, err)
			return
		}
		w.Header().Set(constants.HeaderLocation, constants.PathWrapped+"/"+string(id))
		WriteJSON(w, http.StatusAccepted, StartWrappedResponseDTO{ID: string(id)})
	})
}

// parsePeriod reads the optional day bounds; an empty one stays the zero time (open).
func parsePeriod(body StartWrappedRequestDTO) (from, to time.Time, err error) {
	if from, err = parseDay(body.From); err != nil {
		return time.Time{}, time.Time{}, err
	}
	if to, err = parseDay(body.To); err != nil {
		return time.Time{}, time.Time{}, err
	}
	return from, to, nil
}

func parseDay(s string) (time.Time, error) {
	if s == "" {
		return time.Time{}, nil
	}
	t, err := time.Parse(constants.DateLayout, s)
	// 0001-01-01 is the zero time, which would read as an open bound.
	if err != nil || t.IsZero() {
		return time.Time{}, fmt.Errorf("%w: %q is not a %s date", domain.ErrInvalidPeriod, s, constants.DateLayout)
	}
	return t, nil
}
