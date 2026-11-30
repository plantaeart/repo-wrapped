package httpapi_test

import (
	"log/slog"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"repowrapped/internal/adapter/httpapi"
	"repowrapped/internal/domain"
)

const (
	indexBody  = "<html>spa</html>"
	assetBody  = "console.log(1)"
	secretBody = "top-secret"
)

// staticSite writes index.html and assets/app.js in a directory that also has a secret next to it.
func staticSite(t *testing.T) (dir string) {
	t.Helper()
	parent := t.TempDir()
	dir = filepath.Join(parent, "site")
	if err := os.MkdirAll(filepath.Join(dir, "assets"), 0o750); err != nil {
		t.Fatal(err)
	}
	for name, body := range map[string]string{
		filepath.Join(dir, "index.html"):          indexBody,
		filepath.Join(dir, "assets", "app.js"):    assetBody,
		filepath.Join(parent, "secret.txt"):       secretBody,
		filepath.Join(dir, "assets", "style.css"): "a{}",
	} {
		if err := os.WriteFile(name, []byte(body), 0o600); err != nil {
			t.Fatal(err)
		}
	}
	return dir
}

func staticRouter(t *testing.T, dir string) http.Handler {
	t.Helper()
	static, err := httpapi.NewStaticHandler(dir)
	if err != nil {
		t.Fatal(err)
	}
	return httpapi.NewRouter(httpapi.Routes(httpapi.Deps{}), static, slog.New(slog.DiscardHandler))
}

func serve(t *testing.T, h http.Handler, target string) *httptest.ResponseRecorder {
	t.Helper()
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, newRequest(t, http.MethodGet, target, nil))
	return rec
}

func TestStaticHandler(t *testing.T) {
	router := staticRouter(t, staticSite(t))

	t.Run("T-RW-GO-130 serves an existing file with its content type", func(t *testing.T) {
		rec := serve(t, router, "/assets/app.js")
		if rec.Code != http.StatusOK || rec.Body.String() != assetBody || !strings.Contains(rec.Header().Get("Content-Type"), "javascript") {
			t.Fatalf("code=%d type=%q body=%q", rec.Code, rec.Header().Get("Content-Type"), rec.Body.String())
		}
	})

	t.Run("T-RW-GO-131 caches assets for good and everything else never", func(t *testing.T) {
		for target, want := range map[string]string{
			"/assets/app.js": "public, max-age=31536000, immutable",
			"/index.html":    "no-cache",
			"/":              "no-cache",
			"/wrapped/abc":   "no-cache",
		} {
			if got := serve(t, router, target).Header().Get("Cache-Control"); got != want {
				t.Errorf("%s: Cache-Control=%q, want %q", target, got, want)
			}
		}
	})

	t.Run("T-RW-GO-132 an unknown path serves index.html with 200", func(t *testing.T) {
		rec := serve(t, router, "/wrapped/abc")
		if rec.Code != http.StatusOK || rec.Body.String() != indexBody {
			t.Fatalf("code=%d body=%q", rec.Code, rec.Body.String())
		}
	})

	t.Run("T-RW-GO-133 an unknown API path stays a 404 problem", func(t *testing.T) {
		rec := serve(t, router, "/api/v1/nope")
		if rec.Code != http.StatusNotFound || decodeProblem(t, rec).Code != domain.ErrorCodeRouteNotFound {
			t.Fatalf("code=%d body=%q", rec.Code, rec.Body.String())
		}
	})

	t.Run("T-RW-GO-134 without a static directory the root is a 404 problem", func(t *testing.T) {
		rec := serve(t, newTestRouter(), "/")
		if rec.Code != http.StatusNotFound || decodeProblem(t, rec).Code != domain.ErrorCodeRouteNotFound {
			t.Fatalf("code=%d body=%q", rec.Code, rec.Body.String())
		}
	})

	t.Run("T-RW-GO-135 no path reaches a file outside the directory", func(t *testing.T) {
		static, err := httpapi.NewStaticHandler(staticSite(t))
		if err != nil {
			t.Fatal(err)
		}
		for _, target := range []string{"/../secret.txt", "/../../etc/passwd", "/%2e%2e/secret.txt", "/assets/..%2f..%2fsecret.txt"} {
			rec := serve(t, static, target)
			if strings.Contains(rec.Body.String(), secretBody) || strings.Contains(rec.Body.String(), "root:") {
				t.Errorf("%s leaked a file outside the directory", target)
			}
		}
	})
}
