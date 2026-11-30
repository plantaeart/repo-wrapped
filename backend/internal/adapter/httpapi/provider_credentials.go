package httpapi

import (
	"net/http"
	"strings"

	"repowrapped/internal/constants"
	"repowrapped/internal/port"
)

// providerCredentials reads the caller's token for this call only; it is never stored or logged.
func providerCredentials(r *http.Request) port.Credentials {
	return port.Credentials{Token: strings.TrimSpace(r.Header.Get(constants.HeaderProviderToken))}
}
