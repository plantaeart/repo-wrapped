package httpapi

import (
	"log/slog"
	"net/http"
	"runtime/debug"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
)

// RecoverMiddleware turns a handler panic into a 500 problem; the panic stays in the log only.
func RecoverMiddleware(next http.Handler, logger *slog.Logger) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		defer func() {
			if p := recover(); p != nil {
				if p == http.ErrAbortHandler { //nolint:errorlint // recover() yields a value, not a wrapped error
					panic(p) // the documented way to abort a response: not ours to answer
				}
				logger.Error("panic in handler",
					slog.Any("panic", p),
					slog.String("stack", string(debug.Stack())),
					slog.String("request_id", w.Header().Get(constants.HeaderRequestID)))
				WriteProblem(w, http.StatusInternalServerError, domain.ErrorCodeServerInternal, "")
			}
		}()
		next.ServeHTTP(w, r)
	})
}
