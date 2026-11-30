package domain

import "encoding/json"

// Highlight is one slide of the story.
type Highlight struct {
	Kind    HighlightKind
	Payload HighlightPayload
}

// MarshalJSON writes {"kind": ..., "data": payload}.
func (h Highlight) MarshalJSON() ([]byte, error) {
	return json.Marshal(struct {
		Kind HighlightKind    `json:"kind"`
		Data HighlightPayload `json:"data"`
	}{h.Kind, h.Payload})
}
