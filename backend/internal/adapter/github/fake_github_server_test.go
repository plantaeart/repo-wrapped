package github

import (
	"context"
	"encoding/json"
	"fmt"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"regexp"
	"strconv"
	"sync"
	"testing"
	"time"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

const (
	testToken   = "ghp_test_secret"
	graphQLPath = "/graphql"
)

var operationName = regexp.MustCompile(`query\s+(\w+)`)

type recordedRequest struct {
	Path          string
	Operation     string
	Authorization string
	Variables     map[string]any
}

// fakeGitHub is an httptest server that replays recorded answers per GraphQL operation (and one REST handler)
// and records every request, so tests can count pages, read headers and prove a call never happened.
type fakeGitHub struct {
	t        *testing.T
	server   *httptest.Server
	mu       sync.Mutex
	requests []recordedRequest
	graphQL  map[string]func(w http.ResponseWriter, vars map[string]any)
	rest     http.HandlerFunc
	sleeps   []time.Duration // waits the provider asked for (never really slept)
	clock    time.Time       // advances by every wait, so a pause ends without real time passing
}

func newFakeGitHub(t *testing.T) *fakeGitHub {
	t.Helper()
	f := &fakeGitHub{t: t, graphQL: map[string]func(http.ResponseWriter, map[string]any){}, clock: time.Date(2030, 1, 1, 0, 0, 0, 0, time.UTC)}
	f.server = httptest.NewServer(http.HandlerFunc(f.serve))
	t.Cleanup(f.server.Close)
	return f
}

func (f *fakeGitHub) serve(w http.ResponseWriter, r *http.Request) {
	rec := recordedRequest{Path: r.URL.Path, Authorization: r.Header.Get(headerAuthorization)}
	if r.URL.Path != graphQLPath {
		f.record(rec)
		if f.rest == nil {
			http.NotFound(w, r)
			return
		}
		f.rest(w, r)
		return
	}
	var body struct {
		Query     string         `json:"query"`
		Variables map[string]any `json:"variables"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		f.t.Errorf("decode graphql request: %v", err)
	}
	if m := operationName.FindStringSubmatch(body.Query); m != nil {
		rec.Operation = m[1]
	}
	rec.Variables = body.Variables
	f.record(rec)
	handler, ok := f.graphQL[rec.Operation]
	if !ok {
		f.t.Errorf("unexpected operation %q", rec.Operation)
		http.Error(w, "unexpected operation", http.StatusInternalServerError)
		return
	}
	handler(w, body.Variables)
}

func (f *fakeGitHub) record(r recordedRequest) {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.requests = append(f.requests, r)
}

func (f *fakeGitHub) recorded() []recordedRequest {
	f.mu.Lock()
	defer f.mu.Unlock()
	return append([]recordedRequest(nil), f.requests...)
}

func (f *fakeGitHub) count(operation string) int {
	n := 0
	for _, r := range f.recorded() {
		if r.Operation == operation {
			n++
		}
	}
	return n
}

// onGraphQL answers an operation with a handler.
func (f *fakeGitHub) onGraphQL(operation string, h func(w http.ResponseWriter, vars map[string]any)) {
	f.graphQL[operation] = h
}

// replay answers an operation with the same recorded fixture every time.
func (f *fakeGitHub) replay(operation, fixtureName string) {
	f.onGraphQL(operation, func(w http.ResponseWriter, _ map[string]any) { _, _ = w.Write(fixture(f.t, fixtureName)) })
}

// reply answers an operation with a literal body.
func (f *fakeGitHub) reply(operation, body string) {
	f.onGraphQL(operation, func(w http.ResponseWriter, _ map[string]any) { _, _ = w.Write([]byte(body)) })
}

func (f *fakeGitHub) provider(defaultToken string) *Provider {
	return f.providerLogging(defaultToken, nil)
}

func (f *fakeGitHub) providerLogging(defaultToken string, logger *slog.Logger) *Provider {
	p := NewProvider(ProviderConfig{APIBaseURL: f.server.URL, GraphQLURL: f.server.URL + graphQLPath, DefaultToken: defaultToken, Logger: logger}, f.server.Client())
	p.pacer.now = func() time.Time {
		f.mu.Lock()
		defer f.mu.Unlock()
		return f.clock
	}
	p.pacer.sleep = func(ctx context.Context, d time.Duration) error {
		f.mu.Lock()
		f.sleeps = append(f.sleeps, d)
		f.clock = f.clock.Add(d)
		f.mu.Unlock()
		return ctx.Err()
	}
	return p
}

func (f *fakeGitHub) slept() []time.Duration {
	f.mu.Lock()
	defer f.mu.Unlock()
	return append([]time.Duration(nil), f.sleeps...)
}

// variablesOf returns the variables of every request of an operation, in arrival order.
func (f *fakeGitHub) variablesOf(operation string) []map[string]any {
	var vars []map[string]any
	for _, r := range f.recorded() {
		if r.Operation == operation {
			vars = append(vars, r.Variables)
		}
	}
	return vars
}

func fixture(t *testing.T, name string) []byte {
	t.Helper()
	data, err := os.ReadFile(filepath.Join("testdata", name))
	if err != nil {
		t.Fatal(err)
	}
	return data
}

func testRef() domain.RepoRef {
	return domain.RepoRef{Provider: domain.ProviderGitHub, Owner: "octocat", Name: "Hello-World"}
}

func withToken() port.Credentials { return port.Credentials{Token: testToken} }

// pagedAnswer serves total items in pages of size per; item(i) renders node i, wrapper wraps the page.
func pagedAnswer(total, per int, item func(i int) string, wrapper string) func(http.ResponseWriter, map[string]any) {
	return func(w http.ResponseWriter, vars map[string]any) {
		start := 0
		if after, ok := vars["after"].(string); ok {
			_, _ = fmt.Sscanf(after, "c%d", &start)
		}
		end := min(start+per, total)
		nodes := ""
		for i := start; i < end; i++ {
			if i > start {
				nodes += ","
			}
			nodes += item(i)
		}
		_, _ = fmt.Fprintf(w, wrapper, end < total, fmt.Sprintf("c%d", end), nodes)
	}
}

const commitsWrapper = `"repository":{"defaultBranchRef":{"target":{"history":{"pageInfo":{"hasNextPage":%t,"endCursor":%q},"nodes":[%s]}}}}}}`

// commitHistory serves a repository whose commits (newest first) have the given dates: CommitCount answers
// totalCount for a [since, until] window, Commits pages that window; both honor GitHub's inclusive bounds.
type commitHistory struct {
	dates     []time.Time
	createdAt time.Time
	perPage   int
	remaining func() int // the GraphQL points left each answer reports; nil: no rateLimit block
}

func (h commitHistory) window(vars map[string]any) []int {
	bound := func(key string) (time.Time, bool) {
		raw, ok := vars[key].(string)
		if !ok {
			return time.Time{}, false
		}
		t, err := time.Parse(time.RFC3339, raw)
		if err != nil {
			panic(err)
		}
		return t, true
	}
	since, hasSince := bound("since")
	until, hasUntil := bound("until")
	var idx []int
	for i, d := range h.dates {
		if (!hasSince || !d.Before(since)) && (!hasUntil || !d.After(until)) {
			idx = append(idx, i)
		}
	}
	return idx
}

func (h commitHistory) count(w http.ResponseWriter, vars map[string]any) {
	_, _ = fmt.Fprintf(w, `{"data":{%s"repository":{"createdAt":%q,"defaultBranchRef":{"target":{"history":{"totalCount":%d}}}}}}`,
		h.rateLimit(), h.createdAt.Format(time.RFC3339), len(h.window(vars)))
}

func (h commitHistory) commits(w http.ResponseWriter, vars map[string]any) {
	idx := h.window(vars)
	pagedAnswer(len(idx), h.perPage, func(i int) string { return h.item(idx[i]) }, `{"data":{`+h.rateLimit()+commitsWrapper)(w, vars)
}

// rateLimit is the answer's rateLimit block, with its trailing comma.
func (h commitHistory) rateLimit() string {
	if h.remaining == nil {
		return ""
	}
	return fmt.Sprintf(`"rateLimit":{"remaining":%d,"resetAt":"2030-01-01T01:00:00Z","cost":1},`, h.remaining())
}

func (h commitHistory) item(i int) string {
	return fmt.Sprintf(`{"oid":"sha%d","messageHeadline":"commit %d","committedDate":%q,"additions":1,"deletions":1,"author":{"name":"A","email":"a@example.com","user":{"login":"a"}}}`,
		i, i, h.dates[i].Format(time.RFC3339))
}

// serveHistory registers both commit operations on the fake.
func (f *fakeGitHub) serveHistory(h commitHistory) {
	f.onGraphQL("CommitCount", h.count)
	f.onGraphQL("Commits", h.commits)
}

// hourlyHistory is n commits one hour apart, the newest at newest.
func hourlyHistory(n int, newest time.Time) commitHistory {
	dates := make([]time.Time, n)
	for i := range dates {
		dates[i] = newest.Add(-time.Duration(i) * time.Hour)
	}
	return commitHistory{dates: dates, createdAt: dates[n-1], perPage: constants.GitHubCommitPageSize}
}

const pullRequestsWrapper = `{"data":{"repository":{"pullRequests":{"pageInfo":{"hasNextPage":%t,"endCursor":%q},"nodes":[%s]}}}}`

func pullRequestItem(i int) string {
	return fmt.Sprintf(`{"number":%d,"state":"OPEN","createdAt":"2024-01-02T03:04:05Z","mergedAt":null,"author":{"login":"a"}}`, i)
}

func itoa(i int) string { return strconv.Itoa(i) }
