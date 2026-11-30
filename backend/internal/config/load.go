package config

import (
	"fmt"
	"log/slog"
	"math"
	"net"
	"strconv"

	"repowrapped/internal/constants"
)

// Load reads and validates the configuration; getenv is injected (os.Getenv in production).
func Load(getenv func(string) string) (Config, error) {
	addr := valueOr(getenv(constants.EnvAddr), constants.DefaultAddr)
	if err := validateAddr(addr); err != nil {
		return Config{}, InvalidEnvError{Name: constants.EnvAddr, Reason: err.Error()}
	}

	var level slog.Level
	if err := level.UnmarshalText([]byte(valueOr(getenv(constants.EnvLogLevel), constants.DefaultLogLevel))); err != nil {
		return Config{}, InvalidEnvError{Name: constants.EnvLogLevel, Reason: err.Error()}
	}

	format, err := ParseLogFormat(valueOr(getenv(constants.EnvLogFormat), constants.DefaultLogFormat))
	if err != nil {
		return Config{}, InvalidEnvError{Name: constants.EnvLogFormat, Reason: err.Error()}
	}

	return Config{
		Addr:        addr,
		LogLevel:    level,
		LogFormat:   format,
		GitHubToken: getenv(constants.EnvGitHubToken),
		StaticDir:   getenv(constants.EnvStaticDir),
	}, nil
}

func validateAddr(addr string) error {
	_, port, err := net.SplitHostPort(addr)
	if err != nil {
		return err
	}
	n, err := strconv.Atoi(port)
	if err != nil || n < 0 || n > math.MaxUint16 {
		return fmt.Errorf("invalid port %q", port)
	}
	return nil
}

func valueOr(value, fallback string) string {
	if value == "" {
		return fallback
	}
	return value
}
