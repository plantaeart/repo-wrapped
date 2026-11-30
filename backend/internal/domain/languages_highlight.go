package domain

// LanguagesHighlight lists the top languages; the remainder is one entry named "other".
type LanguagesHighlight struct {
	Languages []LanguageShare `json:"languages"`
}

func (LanguagesHighlight) HighlightKind() HighlightKind { return HighlightKindLanguages }
