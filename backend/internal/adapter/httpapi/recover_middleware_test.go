package httpapi_test

import (
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"repowrapped/internal/adapter/httpapi"
	"repowrapped/internal/domain"
)

func TestRecoverMiddleware(t *testing.T) {
	t.Run("T-RW-GO-013 a panic answers 500 server.internal and the server keeps serving", func(t *testing.T) {
		const secret = "secret panic text"
		routes := append(httpapi.Routes(httpapi.Deps{}), httpapi.Route{
			Method:  http.MethodGet,
			Pattern: "/boom",
			Handler: http.HandlerFunc(func(http.ResponseWriter, *http.Request) { panic(secret) }),
		})
		router := httpapi.NewRouter(routes, nil, slog.New(slog.DiscardHandler))

		for range 2 {
			rec := httptest.NewRecorder()
			router.ServeHTTP(rec, newRequest(t, http.MethodGet, "/boom", nil))
			if rec.Code != http.StatusInternalServerError || strings.Contains(rec.Body.String(), secret) ||
				decodeProblem(t, rec).Code != domain.ErrorCodeServerInternal {
				t.Fatalf("code=%d body=%q", rec.Code, rec.Body.String())
			}
		}

		rec := httptest.NewRecorder()
		router.ServeHTTP(rec, newRequest(t, http.MethodGet, "/api/v1/health", nil))
		if rec.Code != http.StatusOK {
			t.Fatalf("health code=%d", rec.Code)
		}
	})
}
