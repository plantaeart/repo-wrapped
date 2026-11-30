package main

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestHealthcheck(t *testing.T) {
	t.Run("T-RW-GO-136 a healthy server gives no error", func(t *testing.T) {
		srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) { w.WriteHeader(http.StatusOK) }))
		defer srv.Close()
		if err := runHealthcheck(t.Context(), srv.Listener.Addr().String(), srv.Client()); err != nil {
			t.Fatal(err)
		}
	})

	t.Run("T-RW-GO-137 a closed port and a 500 both fail", func(t *testing.T) {
		srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) { w.WriteHeader(http.StatusInternalServerError) }))
		addr := srv.Listener.Addr().String()
		if err := runHealthcheck(t.Context(), addr, srv.Client()); err == nil {
			t.Error("a 500 passed")
		}
		srv.Close()
		if err := runHealthcheck(t.Context(), addr, srv.Client()); err == nil {
			t.Error("a closed port passed")
		}
	})

	t.Run("T-RW-GO-138 a wildcard address targets 127.0.0.1", func(t *testing.T) {
		for _, addr := range []string{":8080", "0.0.0.0:8080", "[::]:8080", "127.0.0.1:8080"} {
			if got, want := healthURL(addr), "http://127.0.0.1:8080/api/v1/health"; got != want {
				t.Errorf("%s: got %s, want %s", addr, got, want)
			}
		}
	})
}
