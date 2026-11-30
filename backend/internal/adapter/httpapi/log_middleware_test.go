package httpapi_test

import (
	"bytes"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"repowrapped/internal/adapter/httpapi"
)

func TestLogMiddleware(t *testing.T) {
	t.Run("T-RW-GO-017 the log holds neither headers nor body", func(t *testing.T) {
		var buf bytes.Buffer
		router := httpapi.NewRouter(httpapi.Routes(httpapi.Deps{}), nil, slog.New(slog.NewTextHandler(&buf, nil)))

		req := newRequest(t, http.MethodPost, "/api/v1/health", strings.NewReader("body-secret"))
		req.Header.Set("Authorization", "Bearer auth-secret")
		req.Header.Set("X-Provider-Token", "token-secret")
		router.ServeHTTP(httptest.NewRecorder(), req)

		out := buf.String()
		if !strings.Contains(out, "status=405") {
			t.Fatalf("no request line: %q", out)
		}
		for _, secret := range []string{"body-secret", "auth-secret", "token-secret"} {
			if strings.Contains(out, secret) {
				t.Fatalf("log leaks %q: %q", secret, out)
			}
		}
	})
}
