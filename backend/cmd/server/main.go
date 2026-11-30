package main

import (
	"context"
	"fmt"
	"io"
	"net"
	"net/http"
	"os"
	"os/signal"
	"syscall"

	"repowrapped/internal/adapter/clock"
	"repowrapped/internal/adapter/github"
	"repowrapped/internal/adapter/httpapi"
	"repowrapped/internal/adapter/idgen"
	"repowrapped/internal/adapter/memory"
	"repowrapped/internal/analysis"
	"repowrapped/internal/app"
	"repowrapped/internal/config"
	"repowrapped/internal/constants"
	"repowrapped/internal/logging"
)

func main() {
	if err := run(context.Background(), os.Getenv, os.Stderr); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}

func run(ctx context.Context, getenv func(string) string, stderr io.Writer) error {
	cfg, err := config.Load(getenv)
	if err != nil {
		return err
	}
	logger := logging.NewLogger(stderr, cfg.LogLevel, cfg.LogFormat)

	client := &http.Client{Timeout: constants.ProviderClientTimeout}
	registry, err := app.NewProviderRegistry(github.NewProvider(github.ProviderConfig{DefaultToken: cfg.GitHubToken}, client))
	if err != nil {
		return err
	}
	logger.Info("providers", "registered", registry.Providers())

	clk := clock.SystemClock{}
	store, cache := memory.NewJobStore(clk), memory.NewResultCache(clk)
	runner := app.NewJobRunner(store, cache, analysis.NewDefaultRegistry(clk), logger, constants.MaxConcurrentJobs)
	routes := httpapi.Routes(httpapi.Deps{
		Providers: registry,
		Start:     app.NewStartWrapped(registry, idgen.RandomIDGenerator{}, clk, store, cache, runner),
		Cancel:    app.NewCancelJob(store, runner),
		Store:     store,
		Clock:     clk,
		Logger:    logger,
	})

	ctx, stop := signal.NotifyContext(ctx, os.Interrupt, syscall.SIGTERM)
	defer stop()

	ln, err := (&net.ListenConfig{}).Listen(ctx, "tcp", cfg.Addr)
	if err != nil {
		return fmt.Errorf("listen: %w", err)
	}
	logger.Info("listening", "addr", ln.Addr().String())

	server := httpapi.NewServer(ln, httpapi.NewRouter(routes, logger), logger)
	// An open event stream would hold the server shutdown: cancelling the jobs ends their streams.
	server.OnShutdown(func() { _ = stopJobs(ctx, runner) })
	if err := server.Run(ctx); err != nil {
		return err
	}
	if err := stopJobs(ctx, runner); err != nil {
		return fmt.Errorf("stop jobs: %w", err)
	}
	logger.Info("stopped")
	return nil
}

// stopJobs cancels the running jobs and waits for them, at most ShutdownTimeout.
func stopJobs(ctx context.Context, runner *app.JobRunner) error {
	shutdownCtx, cancel := context.WithTimeout(context.WithoutCancel(ctx), constants.ShutdownTimeout)
	defer cancel()
	return runner.Shutdown(shutdownCtx)
}
