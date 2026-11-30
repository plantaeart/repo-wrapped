package domain

// RankedContributor is one line of the commit ranking.
type RankedContributor struct {
	Name         string  `json:"name"`
	Commits      int     `json:"commits"`
	SharePercent float64 `json:"sharePercent"`
}
