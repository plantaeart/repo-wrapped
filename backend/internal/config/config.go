package config

import "log/slog"

// Config is the validated process configuration.
type Config struct {
	Addr        string
	LogLevel    slog.Level
	LogFormat   LogFormat
	GitHubToken string
	StaticDir   string
	DataDir     string
}
