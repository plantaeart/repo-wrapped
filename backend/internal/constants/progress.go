package constants

import "time"

// ProgressInterval is the least time between two progress events of a job (stage changes and the last item excepted).
const ProgressInterval = 250 * time.Millisecond

// DateLayout is the wire and cache-key format of a period day.
const DateLayout = time.DateOnly
