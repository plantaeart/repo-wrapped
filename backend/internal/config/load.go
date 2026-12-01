package config

import (
	"errors"
	"fmt"
	"io/fs"
	"log/slog"
	"math"
	"net"
	"os"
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

	dataDir := valueOr(getenv(constants.EnvDataDir), constants.DefaultDataDir)
	if err := validateDataDir(dataDir); err != nil {
		return Config{}, InvalidEnvError{Name: constants.EnvDataDir, Reason: err.Error()}
	}

	return Config{
		Addr:        addr,
		LogLevel:    level,
		LogFormat:   format,
		GitHubToken: getenv(constants.EnvGitHubToken),
		StaticDir:   getenv(constants.EnvStaticDir),
		DataDir:     dataDir,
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

// validateDataDir accepts a missing path (the store creates it) but not a file.
func validateDataDir(dir string) error {
	info, err := os.Stat(dir)
	switch {
	case errors.Is(err, fs.ErrNotExist):
		return nil
	case err != nil:
		return err
	case !info.IsDir():
		return fmt.Errorf("%q is not a directory", dir)
	}
	return nil
}

func valueOr(value, fallback string) string {
	if value == "" {
		return fallback
	}
	return value
}
