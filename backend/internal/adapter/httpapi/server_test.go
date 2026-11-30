package httpapi_test

import (
	"context"
	"log/slog"
	"net"
	"net/http"
	"net/http/httptest"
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

func TestStreamingWriteTimeout(t *testing.T) {
	t.Run("T-RW-GO-109 the event stream outlives the server write timeout while a normal route is cut", func(t *testing.T) {
		const (
			writeTimeout = 100 * time.Millisecond
			heartbeat    = 20 * time.Millisecond
		)
		a := newAPI(t, 1)
		a.newJob("j")
		events := httpapi.JobEventsHandler(a.store, httpapi.NewProblemMapper(a.clock, a.deps.Logger), heartbeat)
		mux := http.NewServeMux()
		mux.Handle("GET /stream", http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			r.SetPathValue("id", "j")
			events.ServeHTTP(w, r)
		}))
		mux.HandleFunc("GET /plain", func(w http.ResponseWriter, _ *http.Request) {
			time.Sleep(3 * writeTimeout)
			_, _ = w.Write([]byte("late"))
		})
		srv := httptest.NewUnstartedServer(mux)
		srv.Config.WriteTimeout = writeTimeout
		srv.Start()
		defer srv.Close()

		ctx, cancel := context.WithTimeout(t.Context(), streamWait)
		defer cancel()
		resp, err := srv.Client().Do(mustGet(ctx, t, srv.URL+"/stream"))
		if err != nil {
			t.Fatal(err)
		}
		defer resp.Body.Close()
		time.AfterFunc(5*writeTimeout, func() { a.finishWithResult(t, "j") })
		if _, heartbeats := readFrames(t, resp); heartbeats < 2*int(writeTimeout/heartbeat) {
			t.Fatalf("stream was cut: %d heartbeats", heartbeats)
		}

		if plain, err := srv.Client().Do(mustGet(ctx, t, srv.URL+"/plain")); err == nil {
			_ = plain.Body.Close()
			t.Fatal("a normal route past the write timeout was not cut")
		}
	})
}

func mustGet(ctx context.Context, t *testing.T, target string) *http.Request {
	t.Helper()
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, target, nil)
	if err != nil {
		t.Fatal(err)
	}
	return req
}

func TestServerOnShutdown(t *testing.T) {
	t.Run("runs the registered hook when the context ends", func(t *testing.T) {
		ln, err := (&net.ListenConfig{}).Listen(t.Context(), "tcp", "127.0.0.1:0")
		if err != nil {
			t.Fatal(err)
		}
		server := httpapi.NewServer(ln, http.NotFoundHandler(), slog.New(slog.DiscardHandler))
		hooked := make(chan struct{})
		server.OnShutdown(func() { close(hooked) })
		ctx, cancel := context.WithCancel(t.Context())
		runErr := make(chan error, 1)
		go func() { runErr <- server.Run(ctx) }()
		cancel()
		select {
		case <-hooked:
		case <-time.After(streamWait):
			t.Fatal("hook not called")
		}
		if err := <-runErr; err != nil {
			t.Fatal(err)
		}
	})
}
