package config

import "fmt"

// InvalidEnvError names the environment variable that holds an invalid value.
type InvalidEnvError struct {
	Name   string
	Reason string
}

func (e InvalidEnvError) Error() string {
	return fmt.Sprintf("invalid %s: %s", e.Name, e.Reason)
}
