package httpapi

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"net"
	"net/http"

	"repowrapped/internal/constants"
)

// Server serves a handler on a listener until its context ends, then drains in-flight requests.
type Server struct {
	srv *http.Server
	ln  net.Listener
}

// NewServer prepares the server; the caller owns the listener choice (and so the address).
func NewServer(ln net.Listener, handler http.Handler, logger *slog.Logger) *Server {
	return &Server{
		ln: ln,
		srv: &http.Server{
			Handler:           handler,
			ReadHeaderTimeout: constants.ReadHeaderTimeout,
			ReadTimeout:       constants.ReadTimeout,
			WriteTimeout:      constants.WriteTimeout,
			IdleTimeout:       constants.IdleTimeout,
			ErrorLog:          slog.NewLogLogger(logger.Handler(), slog.LevelError),
		},
	}
}

// OnShutdown registers fn to run when the shutdown starts, before in-flight requests are awaited: it lets
// long-lived streams end (their jobs get cancelled) instead of holding the shutdown until its timeout.
func (s *Server) OnShutdown(fn func()) { s.srv.RegisterOnShutdown(fn) }

// Run blocks until ctx is cancelled and the shutdown is done, or until serving fails.
func (s *Server) Run(ctx context.Context) error {
	errc := make(chan error, 1)
	go func() { errc <- s.srv.Serve(s.ln) }()

	select {
	case err := <-errc:
		if errors.Is(err, http.ErrServerClosed) {
			return nil
		}
		return fmt.Errorf("serve: %w", err)
	case <-ctx.Done():
	}

	shutdownCtx, cancel := context.WithTimeout(context.WithoutCancel(ctx), constants.ShutdownTimeout)
	defer cancel()
	if err := s.srv.Shutdown(shutdownCtx); err != nil {
		return fmt.Errorf("shutdown: %w", err)
	}
	return nil
}
