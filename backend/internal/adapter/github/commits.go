package github

import (
	"context"
	"errors"
	"slices"

	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

// Commits reads the default branch history in [opts.Since, opts.Until), newest first. The period is cut into
// windows fetched concurrently (see planCommitWindows); when GitHub cannot count them it reads one window.
func (p *Provider) Commits(ctx context.Context, ref domain.RepoRef, creds port.Credentials, opts port.FetchOptions) (domain.CommitHistory, error) {
	token, err := tokenFor(creds, p.defaultToken)
	if err != nil {
		return domain.CommitHistory{}, err
	}
	budget := newRateBudget()
	plan, err := p.planCommitWindows(ctx, token, ref, opts, budget)
	total := 0
	switch {
	case errors.Is(err, domain.ErrProviderUnavailable):
		p.sender.log.Warn("counting commits failed; reading the history in one window", "error", err)
		plan = commitPlan{windows: []commitWindow{{since: opts.Since, until: opts.Until}}, limit: opts.Limit}
	case err != nil:
		return domain.CommitHistory{}, err
	default:
		for _, w := range plan.windows {
			total += w.count
		}
		if plan.limit > 0 {
			total = min(total, plan.limit)
		}
		if total > 0 && opts.OnTotal != nil {
			opts.OnTotal(total)
		}
	}

	progress := &commitProgress{onPage: opts.OnPage, total: total}
	results := make([][]domain.Commit, len(plan.windows))
	truncated := make([]bool, len(plan.windows))
	skipped := make([]bool, len(plan.windows))
	err = fanOut(ctx, p.pacer, len(plan.windows), func(ctx context.Context, i int) error {
		if budget.low() { // the points are nearly spent: leave the older windows out rather than fail
			skipped[i] = true
			return nil
		}
		fetched := 0
		windowOpts := port.FetchOptions{Limit: plan.windowLimit(i), OnPage: func(n int) { progress.add(n - fetched); fetched = n }}
		var err error
		results[i], truncated[i], err = paginate(ctx, windowOpts, func(after string) (page[domain.Commit], error) {
			return p.commitPage(ctx, token, ref, plan.windows[i], after, budget)
		})
		return err
	})
	if err != nil {
		return domain.CommitHistory{}, err
	}
	if first := slices.Index(skipped, true); first >= 0 {
		clear(results[first:]) // windows are handed out newest first, but a later one may have started: no hole
		truncated[first] = true
	}
	return mergeCommits(results, truncated, plan, opts), nil
}

func (p *Provider) commitPage(ctx context.Context, token string, ref domain.RepoRef, w commitWindow, after string, budget *rateBudget) (page[domain.Commit], error) {
	var resp commitsResponse
	if err := p.graphQL.do(ctx, token, queryCommits, w.pageVars(ref, after), &resp); err != nil {
		return page[domain.Commit]{}, err
	}
	budget.observe(resp.RateLimit)
	branch := resp.Repository.DefaultBranchRef
	if branch == nil { // an empty repository has no default branch
		return page[domain.Commit]{}, nil
	}
	history := branch.Target.History
	items := make([]domain.Commit, len(history.Nodes))
	for i, n := range history.Nodes {
		items[i] = n.toCommit()
	}
	return page[domain.Commit]{items: items, hasNext: history.PageInfo.HasNextPage, cursor: history.PageInfo.EndCursor}, nil
}

// mergeCommits joins the windows (newest first), keeps each commit once and only inside the period,
// and applies the plan's limit; the history is truncated when the limit (or a window left out) cut it.
func mergeCommits(windows [][]domain.Commit, windowTruncated []bool, plan commitPlan, opts port.FetchOptions) domain.CommitHistory {
	seen := map[string]struct{}{}
	var commits []domain.Commit
	truncated := plan.limit > 0 && plan.total > plan.limit
	for i, items := range windows {
		truncated = truncated || windowTruncated[i]
		for _, c := range items {
			if _, dup := seen[c.SHA]; dup || !inPeriod(c, opts) {
				continue
			}
			seen[c.SHA] = struct{}{}
			commits = append(commits, c)
		}
	}
	if plan.limit > 0 && len(commits) > plan.limit {
		commits, truncated = commits[:plan.limit], true
	}
	return domain.CommitHistory{Commits: commits, Truncated: truncated}
}

// inPeriod is the exact [Since, Until) test; GitHub's own bounds are only second-granular and inclusive.
func inPeriod(c domain.Commit, opts port.FetchOptions) bool {
	return (opts.Since.IsZero() || !c.CommittedAt.Before(opts.Since)) && (opts.Until.IsZero() || c.CommittedAt.Before(opts.Until))
}
