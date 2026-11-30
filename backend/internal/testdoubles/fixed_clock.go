package testdoubles

import (
	"time"

	"repowrapped/internal/port"
)

// FixedClock is a Clock that always says Time.
type FixedClock struct{ Time time.Time }

var _ port.Clock = FixedClock{}

func (c FixedClock) Now() time.Time { return c.Time }
