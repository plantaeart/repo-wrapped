package httpapi

import (
	"net/http"

	"repowrapped/internal/constants"
)

// HealthHandler answers the liveness probe.
func HealthHandler() http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		WriteJSON(w, http.StatusOK, map[string]string{"status": constants.HealthStatusOK})
	})
}
