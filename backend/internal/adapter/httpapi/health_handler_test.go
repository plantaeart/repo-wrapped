package httpapi_test

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"repowrapped/internal/adapter/httpapi"
)

func TestHealthHandler(t *testing.T) {
	t.Run("T-RW-GO-010 answers 200 with status ok", func(t *testing.T) {
		rec := httptest.NewRecorder()
		httpapi.HealthHandler().ServeHTTP(rec, newRequest(t, http.MethodGet, "/api/v1/health", nil))
		if rec.Code != http.StatusOK || strings.TrimSpace(rec.Body.String()) != `{"status":"ok"}` {
			t.Fatalf("code=%d body=%q", rec.Code, rec.Body.String())
		}
	})
}
