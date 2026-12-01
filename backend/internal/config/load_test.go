package config_test

import (
	"errors"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"repowrapped/internal/config"
	"repowrapped/internal/constants"
)

func TestLoad(t *testing.T) {
	t.Run("T-RW-GO-016 an invalid log level fails naming the variable", func(t *testing.T) {
		_, err := config.Load(func(k string) string {
			if k == constants.EnvLogLevel {
				return "loud"
			}
			return ""
		})
		var invalid config.InvalidEnvError
		if !errors.As(err, &invalid) || invalid.Name != constants.EnvLogLevel || !strings.Contains(err.Error(), "RW_LOG_LEVEL") {
			t.Fatalf("err = %v", err)
		}
	})

	for _, addr := range []string{"not-an-address", "localhost:notaport", ":99999"} {
		t.Run("an invalid address "+addr+" fails naming the variable", func(t *testing.T) {
			_, err := config.Load(func(k string) string {
				if k == constants.EnvAddr {
					return addr
				}
				return ""
			})
			var invalid config.InvalidEnvError
			if !errors.As(err, &invalid) || invalid.Name != constants.EnvAddr {
				t.Fatalf("err = %v", err)
			}
		})
	}

	t.Run("an empty environment gives the defaults", func(t *testing.T) {
		cfg, err := config.Load(func(string) string { return "" })
		if err != nil || cfg.Addr != constants.DefaultAddr || cfg.LogFormat != config.LogFormatText {
			t.Fatalf("cfg = %+v, err = %v", cfg, err)
		}
	})
}

func TestLoadDataDir(t *testing.T) {
	envWith := func(dir string) func(string) string {
		return func(k string) string {
			if k == constants.EnvDataDir {
				return dir
			}
			return ""
		}
	}

	t.Run("T-RW-GO-316 the data directory defaults to data and need not exist", func(t *testing.T) {
		cfg, err := config.Load(envWith(""))
		if err != nil || cfg.DataDir != constants.DefaultDataDir {
			t.Fatalf("cfg = %+v, err = %v", cfg, err)
		}
		cfg, err = config.Load(envWith(filepath.Join(t.TempDir(), "missing")))
		if err != nil || !strings.HasSuffix(cfg.DataDir, "missing") {
			t.Fatalf("cfg = %+v, err = %v", cfg, err)
		}
	})

	t.Run("T-RW-GO-317 a data directory that is a file fails naming the variable", func(t *testing.T) {
		file := filepath.Join(t.TempDir(), "f")
		if err := os.WriteFile(file, nil, 0o600); err != nil {
			t.Fatal(err)
		}
		_, err := config.Load(envWith(file))
		var invalid config.InvalidEnvError
		if !errors.As(err, &invalid) || invalid.Name != constants.EnvDataDir {
			t.Fatalf("err = %v", err)
		}
	})
}
