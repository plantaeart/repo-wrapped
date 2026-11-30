package domain

// ActivityClockHighlight counts commits per UTC hour (Hours has 24 entries) and classifies the peak.
type ActivityClockHighlight struct {
	Hours      []int      `json:"hours"`
	PeakHour   int        `json:"peakHour"`
	Chronotype Chronotype `json:"chronotype"`
}

func (ActivityClockHighlight) HighlightKind() HighlightKind { return HighlightKindActivityClock }
