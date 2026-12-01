package github

import (
	"context"
	"time"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

// planCommitWindows cuts the wanted period into windows of at most a few pages, newest first, so they can be
// fetched concurrently. It counts commits with cheap node-less queries and bisects any window that is too big.
// Windows older than the commits that already fill the limit are dropped, the limit being opts.Limit or, when the
// GraphQL points left buy fewer, what they buy (see rateBudget). The plan's total is the whole period's count
// (zero for an empty repository, which yields no windows). Counting goes through the same pacer as the fetch.
//
// shortcut: the split range starts at constants.GitHubHistoryStartYear when the period has no start; commits dated
// before that stay in the oldest window and are read sequentially. Upgrade: find the first commit's date.
func (p *Provider) planCommitWindows(ctx context.Context, token string, ref domain.RepoRef, opts port.FetchOptions, budget *rateBudget) (commitPlan, error) {
	root := commitWindow{since: opts.Since, until: opts.Until}
	var resp commitCountResponse
	if err := p.graphQL.do(ctx, token, queryCommitCount, root.countVars(ref), &resp); err != nil {
		return commitPlan{}, err
	}
	budget.observe(resp.RateLimit)
	if resp.Repository.DefaultBranchRef == nil {
		return commitPlan{}, nil
	}
	root.count = resp.total()
	if rl := resp.RateLimit; rl != nil {
		p.sender.log.Info("github points before reading commits", "remaining", rl.Remaining, "resetAt", rl.ResetAt, "cost", rl.Cost, "commits", root.count)
	}
	lo, hi := opts.Since, opts.Until
	if lo.IsZero() {
		lo = time.Date(constants.GitHubHistoryStartYear, time.January, 1, 0, 0, 0, 0, time.UTC)
	}
	if hi.IsZero() {
		hi = time.Now()
	}

	const bigWindow = constants.GitHubCommitWindowPages * constants.GitHubCommitPageSize
	windows := []commitWindow{root}
	for {
		limit := budget.limit(opts.Limit) // each round's counts may have lowered the points left
		windows = keepNewest(windows, limit)
		var big []int
		for i, w := range windows {
			if w.count > bigWindow && w.splittable(lo, hi) {
				big = append(big, i)
			}
		}
		if len(big) == 0 {
			return commitPlan{windows: windows, total: root.count, limit: limit}, nil
		}
		// only the newer half is counted; the older one is what is left of its parent
		rights := make([]commitWindow, len(big))
		err := fanOut(ctx, p.pacer, len(big), func(ctx context.Context, i int) error {
			w := windows[big[i]]
			rights[i] = commitWindow{since: w.mid(lo, hi), until: w.until}
			var resp commitCountResponse
			if err := p.graphQL.do(ctx, token, queryCommitCount, rights[i].countVars(ref), &resp); err != nil {
				return err
			}
			budget.observe(resp.RateLimit)
			rights[i].count = resp.total()
			return nil
		})
		if err != nil {
			return commitPlan{}, err
		}
		next := make([]commitWindow, 0, len(windows)+len(big))
		for i, w := range windows {
			if len(big) == 0 || big[0] != i {
				next = append(next, w)
				continue
			}
			right := rights[0]
			big, rights = big[1:], rights[1:]
			next = append(next, right, commitWindow{since: w.since, until: right.since, count: max(w.count-right.count, 0)})
		}
		windows = next
	}
}

// keepNewest drops empty windows and every window after the ones whose commits already reach limit (zero: no cap).
func keepNewest(windows []commitWindow, limit int) []commitWindow {
	kept := windows[:0]
	covered := 0
	for _, w := range windows {
		if w.count == 0 {
			continue
		}
		kept = append(kept, w)
		covered += w.count
		if limit > 0 && covered >= limit {
			break
		}
	}
	return kept
}
