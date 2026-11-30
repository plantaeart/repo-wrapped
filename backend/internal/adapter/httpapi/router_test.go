package httpapi_test

import (
	"encoding/json"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"testing"

	"repowrapped/internal/adapter/httpapi"
	"repowrapped/internal/domain"
)

func newRequest(t testing.TB, method, target string, body io.Reader) *http.Request {
	t.Helper()
	return httptest.NewRequestWithContext(t.Context(), method, target, body)
}

func newTestRouter() http.Handler {
	return httpapi.NewRouter(httpapi.Routes(httpapi.Deps{}), nil, slog.New(slog.DiscardHandler))
}

func decodeProblem(t *testing.T, rec *httptest.ResponseRecorder) httpapi.Problem {
	t.Helper()
	var p httpapi.Problem
	if err := json.NewDecoder(rec.Body).Decode(&p); err != nil {
		t.Fatal(err)
	}
	return p
}

func TestRouter(t *testing.T) {
	t.Run("T-RW-GO-011 an unknown path answers 404 route.notFound", func(t *testing.T) {
		rec := httptest.NewRecorder()
		newTestRouter().ServeHTTP(rec, newRequest(t, http.MethodGet, "/nope", nil))
		if rec.Code != http.StatusNotFound || decodeProblem(t, rec).Code != domain.ErrorCodeRouteNotFound {
			t.Fatalf("code=%d", rec.Code)
		}
	})

	t.Run("T-RW-GO-012 a wrong method answers 405 with Allow", func(t *testing.T) {
		rec := httptest.NewRecorder()
		newTestRouter().ServeHTTP(rec, newRequest(t, http.MethodPost, "/api/v1/health", nil))
		if rec.Code != http.StatusMethodNotAllowed || rec.Header().Get("Allow") != "GET, HEAD" ||
			decodeProblem(t, rec).Code != domain.ErrorCodeMethodNotAllowed {
			t.Fatalf("code=%d allow=%q", rec.Code, rec.Header().Get("Allow"))
		}
	})
}
