package main

import (
	"context"
	"fmt"
	"net"
	"net/http"

	"repowrapped/internal/config"
	"repowrapped/internal/constants"
)

// healthcheck probes the server configured by the environment; the container HEALTHCHECK runs it.
func healthcheck(ctx context.Context, getenv func(string) string) error {
	cfg, err := config.Load(getenv)
	if err != nil {
		return err
	}
	ctx, cancel := context.WithTimeout(ctx, constants.HealthcheckTimeout)
	defer cancel()
	return runHealthcheck(ctx, cfg.Addr, &http.Client{})
}

// runHealthcheck succeeds when GET /api/v1/health on addr answers 200.
func runHealthcheck(ctx context.Context, addr string, client *http.Client) error {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, healthURL(addr), nil)
	if err != nil {
		return err
	}
	resp, err := client.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("health answered %d", resp.StatusCode)
	}
	return nil
}

// healthURL turns a listen address into one that can be dialed: a wildcard host becomes loopback.
func healthURL(addr string) string {
	host, port, err := net.SplitHostPort(addr)
	if err != nil {
		return "http://" + addr + constants.PathHealth
	}
	if ip := net.ParseIP(host); host == "" || (ip != nil && ip.IsUnspecified()) {
		host = constants.LoopbackHost
	}
	return "http://" + net.JoinHostPort(host, port) + constants.PathHealth
}
