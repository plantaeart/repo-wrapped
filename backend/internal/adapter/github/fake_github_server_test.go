package github

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"regexp"
	"strconv"
	"sync"
	"testing"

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
}

func newFakeGitHub(t *testing.T) *fakeGitHub {
	t.Helper()
	f := &fakeGitHub{t: t, graphQL: map[string]func(http.ResponseWriter, map[string]any){}}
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
	return NewProvider(ProviderConfig{APIBaseURL: f.server.URL, GraphQLURL: f.server.URL + graphQLPath, DefaultToken: defaultToken}, f.server.Client())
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

const commitsWrapper = `{"data":{"repository":{"defaultBranchRef":{"target":{"history":{"pageInfo":{"hasNextPage":%t,"endCursor":%q},"nodes":[%s]}}}}}}`

const pullRequestsWrapper = `{"data":{"repository":{"pullRequests":{"pageInfo":{"hasNextPage":%t,"endCursor":%q},"nodes":[%s]}}}}`

func commitItem(i int) string {
	return fmt.Sprintf(`{"oid":"sha%d","messageHeadline":"commit %d","committedDate":"2024-01-02T03:04:05Z","additions":%d,"deletions":1,"author":{"name":"A","email":"a@example.com","user":{"login":"a"}}}`, i, i, i)
}

func pullRequestItem(i int) string {
	return fmt.Sprintf(`{"number":%d,"state":"OPEN","createdAt":"2024-01-02T03:04:05Z","mergedAt":null,"additions":1,"deletions":1,"author":{"login":"a"}}`, i)
}

func itoa(i int) string { return strconv.Itoa(i) }
