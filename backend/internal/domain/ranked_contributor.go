package domain

// RankedContributor is one line of the commit ranking. Login is empty for an author the provider did not link.
type RankedContributor struct {
	Name         string  `json:"name"`
	Login        string  `json:"login,omitempty"`
	Commits      int     `json:"commits"`
	SharePercent float64 `json:"sharePercent"`
}
