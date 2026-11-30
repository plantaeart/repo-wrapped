package httpapi

import (
	"net/http"

	"repowrapped/internal/constants"
)

// Routes lists every API route.
func Routes() []Route {
	return []Route{
		{Method: http.MethodGet, Pattern: constants.PathHealth, Handler: HealthHandler()},
	}
}
