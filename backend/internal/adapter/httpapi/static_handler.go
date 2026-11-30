package httpapi

import (
	"fmt"
	"io/fs"
	"net/http"
	"net/url"
	"os"
	"path"
	"strings"

	"repowrapped/internal/constants"
)

// NewStaticHandler serves the built single-page app from dir. A path that is not a file answers
// index.html (client-side routes); assets are cached for good, everything else is revalidated.
// The directory is opened as an os.Root, so no request path can leave it.
func NewStaticHandler(dir string) (http.Handler, error) {
	root, err := os.OpenRoot(dir)
	if err != nil {
		return nil, fmt.Errorf("open static dir: %w", err)
	}
	fsys := root.FS()
	files := http.FileServerFS(fsys)

	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		clean := path.Clean("/" + r.URL.Path)
		if info, err := fs.Stat(fsys, strings.TrimPrefix(clean, "/")); err != nil || info.IsDir() {
			clean = "/" // the folder listing is never served, the app is
		}

		cache := constants.CacheControlNoCache
		if strings.HasPrefix(clean, constants.AssetsPrefix) {
			cache = constants.CacheControlImmutable
		}
		w.Header().Set(constants.HeaderCacheControl, cache)

		files.ServeHTTP(w, withPath(r, clean))
	}), nil
}

func withPath(r *http.Request, p string) *http.Request {
	r2 := r.Clone(r.Context())
	r2.URL = &url.URL{Path: p}
	return r2
}
