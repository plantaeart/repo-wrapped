package config_test

import (
	"errors"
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
