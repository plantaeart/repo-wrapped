package constants

// Defaults used when an environment variable is empty.
const (
	DefaultAddr      = ":8080"
	LoopbackHost     = "127.0.0.1"
	DefaultLogLevel  = "info"
	DefaultLogFormat = "text"
	DefaultDataDir   = "data"
)

// CommandHealthcheck is the first argument that makes the binary probe a running server and exit.
const CommandHealthcheck = "healthcheck"
