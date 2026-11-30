package clock

import (
	"time"

	"repowrapped/internal/port"
)

// SystemClock is the real Clock.
type SystemClock struct{}

var _ port.Clock = SystemClock{}

func (SystemClock) Now() time.Time { return time.Now() }
