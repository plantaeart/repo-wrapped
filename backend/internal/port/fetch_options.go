package port

// FetchOptions bounds a paged read; OnPage reports the running total after each page.
type FetchOptions struct {
	Limit  int
	OnPage func(fetched int)
}
