package github

// commitPlan is what planCommitWindows decides: the windows to read (newest first), the commits the whole period
// holds and how many of them to read at most (zero: no cap), the caller's limit or what the points left can buy.
type commitPlan struct {
	windows []commitWindow
	total   int
	limit   int
}

// windowLimit is how many commits window i can still contribute: what the limit leaves after the windows newer
// than it (zero: no cap). The last window that reaches the limit is thus never read past it.
func (c commitPlan) windowLimit(i int) int {
	if c.limit == 0 {
		return 0
	}
	newer := 0
	for _, w := range c.windows[:i] {
		newer += w.count
	}
	return max(c.limit-newer, 1)
}
