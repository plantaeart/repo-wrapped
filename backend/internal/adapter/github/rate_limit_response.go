package github

import "time"

// rateLimitResponse is GraphQL's rateLimit block: the points left in the hour, when they refill and what the
// query cost.
type rateLimitResponse struct {
	Remaining int       `json:"remaining"`
	ResetAt   time.Time `json:"resetAt"`
	Cost      int       `json:"cost"`
}
