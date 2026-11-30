package domain

// HighlightPayload is the data of one highlight; its JSON is the `data` of the wire highlight.
type HighlightPayload interface {
	HighlightKind() HighlightKind
}
