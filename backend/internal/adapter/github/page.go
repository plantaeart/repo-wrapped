package github

// page is one answer of a paged read, already mapped to domain values.
type page[T any] struct {
	items   []T
	hasNext bool
	cursor  string
}
