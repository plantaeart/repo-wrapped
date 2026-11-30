package httpapi_test

import (
	"context"
	"log/slog"
	"net"
	"net/http"
	"testing"
	"time"

	"repowrapped/internal/adapter/httpapi"
)

func TestServer(t *testing.T) {
	t.Run("T-RW-GO-015 shutdown finishes the in-flight request and refuses new connections", func(t *testing.T) {
		started, release := make(chan struct{}), make(chan struct{})
		handler := http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
			close(started)
			<-release
			w.WriteHeader(http.StatusOK)
		})
		ln, err := (&net.ListenConfig{}).Listen(t.Context(), "tcp", "127.0.0.1:0")
		if err != nil {
			t.Fatal(err)
		}
		ctx, cancel := context.WithCancel(t.Context())
		defer cancel()
		runErr := make(chan error, 1)
		go func() { runErr <- httpapi.NewServer(ln, handler, slog.New(slog.DiscardHandler)).Run(ctx) }()

		status := make(chan int, 1)
		go func() {
			req, _ := http.NewRequestWithContext(t.Context(), http.MethodGet, "http://"+ln.Addr().String(), nil)
			resp, err := http.DefaultClient.Do(req)
			if err != nil {
				status <- 0
				return
			}
			_ = resp.Body.Close()
			status <- resp.StatusCode
		}()
		<-started
		cancel()

		deadline := time.Now().Add(5 * time.Second)
		for {
			conn, err := (&net.Dialer{}).DialContext(t.Context(), "tcp", ln.Addr().String())
			if err != nil {
				break
			}
			_ = conn.Close()
			if time.Now().After(deadline) {
				t.Fatal("new connections still accepted after shutdown")
			}
			time.Sleep(10 * time.Millisecond)
		}

		close(release)
		if got := <-status; got != http.StatusOK {
			t.Fatalf("in-flight request status = %d", got)
		}
		if err := <-runErr; err != nil {
			t.Fatalf("Run = %v", err)
		}
	})
}
