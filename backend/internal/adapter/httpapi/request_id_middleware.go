package httpapi

import (
	"crypto/rand"
	"fmt"
	"net/http"
	"regexp"

	"repowrapped/internal/constants"
)

// RequestIDMiddleware sets X-Request-Id: the client's when valid, else a new one.
func RequestIDMiddleware(next http.Handler) http.Handler {
	valid := regexp.MustCompile(fmt.Sprintf("^[A-Za-z0-9-]{1,%d}$", constants.MaxRequestIDLength))
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		id := r.Header.Get(constants.HeaderRequestID)
		if !valid.MatchString(id) {
			id = rand.Text()
		}
		w.Header().Set(constants.HeaderRequestID, id)
		next.ServeHTTP(w, r)
	})
}
