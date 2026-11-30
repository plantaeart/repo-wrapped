package httpapi

import (
	"net/http"

	"repowrapped/internal/constants"
)

// Routes lists every API route.
func Routes(d Deps) []Route {
	problems := NewProblemMapper(d.Clock, d.Logger)
	return []Route{
		{Method: http.MethodGet, Pattern: constants.PathHealth, Handler: HealthHandler()},
		{Method: http.MethodGet, Pattern: constants.PathContributors, Handler: ContributorsHandler(d.Providers, problems)},
		{Method: http.MethodPost, Pattern: constants.PathWrapped, Handler: StartWrappedHandler(d.Start, problems)},
		{Method: http.MethodGet, Pattern: constants.PathWrappedByID, Handler: GetJobHandler(d.Store, problems)},
		{Method: http.MethodDelete, Pattern: constants.PathWrappedByID, Handler: CancelJobHandler(d.Cancel, problems)},
		{Method: http.MethodGet, Pattern: constants.PathWrappedEvents, Handler: JobEventsHandler(d.Store, problems, constants.HeartbeatInterval)},
	}
}
