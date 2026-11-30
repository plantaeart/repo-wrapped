package constants

import "time"

// Server timeouts. The write timeout is generous: streaming handlers extend their own deadline.
const (
	ReadHeaderTimeout = 5 * time.Second
	ReadTimeout       = 15 * time.Second
	WriteTimeout      = 30 * time.Second
	IdleTimeout       = 60 * time.Second
	ShutdownTimeout   = 10 * time.Second
	HeartbeatInterval = 15 * time.Second

	HealthcheckTimeout = 3 * time.Second
)
