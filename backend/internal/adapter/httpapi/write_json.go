package httpapi

import (
	"encoding/json"
	"net/http"

	"repowrapped/internal/constants"
)

// WriteJSON writes v as a JSON body with the given status.
func WriteJSON(w http.ResponseWriter, status int, v any) {
	writeBody(w, status, constants.ContentTypeJSON, v)
}

func writeBody(w http.ResponseWriter, status int, contentType string, v any) {
	w.Header().Set(constants.HeaderContentType, contentType)
	w.WriteHeader(status)
	// The status is sent: an encode failure can only be a gone client.
	_ = json.NewEncoder(w).Encode(v)
}
