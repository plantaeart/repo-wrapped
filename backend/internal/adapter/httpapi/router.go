package httpapi

import (
	"log/slog"
	"net/http"
	"strings"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
)

const catchAllPattern = "/"

// NewRouter registers the routes and wraps them with the middlewares. A path no route matches
// answers 404, a path matched for other methods only answers 405 with its Allow list. A non-nil
// static handler takes the GET and HEAD requests outside the API.
func NewRouter(routes []Route, static http.Handler, logger *slog.Logger) http.Handler {
	mux := http.NewServeMux()
	for _, r := range routes {
		mux.Handle(r.Method+" "+r.Pattern, r.Handler)
	}
	mux.HandleFunc(catchAllPattern, func(w http.ResponseWriter, r *http.Request) {
		if static != nil && isStaticRequest(r) {
			static.ServeHTTP(w, r)
			return
		}
		if allowed := allowedMethods(mux, r); len(allowed) > 0 {
			w.Header().Set(constants.HeaderAllow, strings.Join(allowed, ", "))
			WriteProblem(w, http.StatusMethodNotAllowed, domain.ErrorCodeMethodNotAllowed, "")
			return
		}
		WriteProblem(w, http.StatusNotFound, domain.ErrorCodeRouteNotFound, "")
	})
	return RequestIDMiddleware(LogMiddleware(RecoverMiddleware(mux, logger), logger))
}

// allowedMethods probes the mux with each method; the catch-all pattern does not count as a match.
func allowedMethods(mux *http.ServeMux, r *http.Request) []string {
	var allowed []string
	for _, m := range []string{
		http.MethodDelete, http.MethodGet, http.MethodHead, http.MethodOptions,
		http.MethodPatch, http.MethodPost, http.MethodPut,
	} {
		_, pattern := mux.Handler(&http.Request{Method: m, URL: r.URL, Host: r.Host})
		if pattern != "" && pattern != catchAllPattern {
			allowed = append(allowed, m)
		}
	}
	return allowed
}

func isStaticRequest(r *http.Request) bool {
	return (r.Method == http.MethodGet || r.Method == http.MethodHead) && !strings.HasPrefix(r.URL.Path, constants.APIPathPrefix)
}
