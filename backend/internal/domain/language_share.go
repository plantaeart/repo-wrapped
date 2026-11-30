package domain

// LanguageShare is a language's size and its percentage of the repository.
type LanguageShare struct {
	Name    string  `json:"name"`
	Bytes   int64   `json:"bytes"`
	Percent float64 `json:"percent"`
}
