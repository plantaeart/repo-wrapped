package github

import (
	"time"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
)

// splitParts is how many halves a window is cut into.
const splitParts = 2

// commitWindow is the half-open period [since, until) of the history and how many commits it holds;
// a zero bound is open.
type commitWindow struct {
	since, until time.Time
	count        int
}

// bounds closes the open ends with lo and hi, the range the planner splits.
func (w commitWindow) bounds(lo, hi time.Time) (from, to time.Time) {
	from, to = w.since, w.until
	if from.IsZero() {
		from = lo
	}
	if to.IsZero() {
		to = hi
	}
	return from, to
}

func (w commitWindow) splittable(lo, hi time.Time) bool {
	from, to := w.bounds(lo, hi)
	return to.Sub(from) >= splitParts*constants.GitHubMinCommitWindow
}

// mid is the whole second halfway through the window.
func (w commitWindow) mid(lo, hi time.Time) time.Time {
	from, to := w.bounds(lo, hi)
	return from.Add(to.Sub(from) / splitParts).Truncate(time.Second)
}

func (w commitWindow) countVars(ref domain.RepoRef) map[string]any {
	vars := repoVars(ref)
	vars["since"] = gitTimestamp(w.since)
	// GitHub's until is inclusive; commit dates have second precision.
	vars["until"] = gitTimestamp(untilInclusive(w.until))
	return vars
}

func (w commitWindow) pageVars(ref domain.RepoRef, after string) map[string]any {
	vars := pageVars(ref, after, constants.GitHubCommitPageSize)
	for k, v := range w.countVars(ref) {
		vars[k] = v
	}
	return vars
}

func untilInclusive(until time.Time) time.Time {
	if until.IsZero() {
		return until
	}
	return until.Add(-time.Second)
}

// gitTimestamp renders a bound for GraphQL; nil leaves it open.
func gitTimestamp(t time.Time) any {
	if t.IsZero() {
		return nil
	}
	return t.UTC().Format(time.RFC3339)
}
