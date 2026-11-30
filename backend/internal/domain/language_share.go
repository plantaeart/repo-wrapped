package domain

// LanguageShare is a language's size and its percentage of the repository.
type LanguageShare struct {
	Name    string
	Bytes   int64
	Percent float64
}
