package domain

// Chronotype is when a contributor tends to commit.
type Chronotype string

const (
	ChronotypeEarlyBird Chronotype = "early_bird"
	ChronotypeDayWalker Chronotype = "day_walker"
	ChronotypeNightOwl  Chronotype = "night_owl"
)
