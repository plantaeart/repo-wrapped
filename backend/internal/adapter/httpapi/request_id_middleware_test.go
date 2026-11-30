package httpapi_test

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestRequestIDMiddleware(t *testing.T) {
	t.Run("T-RW-GO-014 echoes a valid id and replaces an invalid one", func(t *testing.T) {
		router := newTestRouter()
		idFor := func(sent string) string {
			req := newRequest(t, http.MethodGet, "/api/v1/health", nil)
			req.Header.Set("X-Request-Id", sent)
			rec := httptest.NewRecorder()
			router.ServeHTTP(rec, req)
			return rec.Header().Get("X-Request-Id")
		}
		if got := idFor("abc-123"); got != "abc-123" {
			t.Fatalf("valid id = %q", got)
		}
		for _, bad := range []string{"bad id!", "", strings.Repeat("a", 65)} {
			if got := idFor(bad); got == bad || got == "" {
				t.Fatalf("invalid id %q gave %q", bad, got)
			}
		}
	})
}
