package github

import (
	"math"
	"sync/atomic"

	"repowrapped/internal/constants"
)

// rateBudget follows the GraphQL points left while one commit read runs; the lowest answer seen wins.
// Until an answer carries a rateLimit block the budget is unknown and never limits anything.
type rateBudget struct {
	remaining atomic.Int64
}

func newRateBudget() *rateBudget {
	b := &rateBudget{}
	b.remaining.Store(math.MaxInt64)
	return b
}

func (b *rateBudget) observe(r *rateLimitResponse) {
	if r == nil {
		return
	}
	for {
		old := b.remaining.Load()
		if int64(r.Remaining) >= old || b.remaining.CompareAndSwap(old, int64(r.Remaining)) {
			return
		}
	}
}

// low says the points left are down to the reserve: no new window should start.
func (b *rateBudget) low() bool { return b.remaining.Load() < constants.GitHubPointsReserve }

// limit caps wanted commits (zero: no cap) by what the points left can buy while the reserve stays untouched,
// but never below one page.
func (b *rateBudget) limit(wanted int) int {
	remaining := b.remaining.Load()
	if remaining == math.MaxInt64 {
		return wanted
	}
	pages := max((remaining-constants.GitHubPointsReserve)/constants.GitHubCommitPageCost, 1)
	affordable := int(pages) * constants.GitHubCommitPageSize
	if wanted == 0 || affordable < wanted {
		return affordable
	}
	return wanted
}
