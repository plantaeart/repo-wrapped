package httpapi_test

import (
	"bufio"
	"context"
	"net/http"
	"net/http/httptest"
	"strconv"
	"strings"
	"testing"
	"time"

	"repowrapped/internal/adapter/httpapi"
	"repowrapped/internal/domain"
)

const (
	streamWait    = 5 * time.Second
	quickInterval = 10 * time.Millisecond
)

// sseFrame is one parsed event of a stream.
type sseFrame struct{ id, event string }

// streamServer serves the events handler with the given heartbeat; done is closed each time a stream handler returns.
func streamServer(t *testing.T, a *api, heartbeat time.Duration) (srv *httptest.Server, done chan struct{}) {
	t.Helper()
	done = make(chan struct{}, 8)
	problems := httpapi.NewProblemMapper(a.clock, a.deps.Logger)
	events := httpapi.JobEventsHandler(a.store, problems, heartbeat)
	srv = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		defer func() { done <- struct{}{} }()
		r.SetPathValue("id", strings.TrimPrefix(r.URL.Path, "/"))
		events.ServeHTTP(w, r)
	}))
	t.Cleanup(srv.Close)
	return srv, done
}

// routerServer serves the whole router, middlewares included; the events of job id live at eventsPath(id).
func routerServer(t *testing.T, a *api) *httptest.Server {
	t.Helper()
	srv := httptest.NewServer(a.handler)
	t.Cleanup(srv.Close)
	return srv
}

func eventsPath(id string) string { return "api/v1/wrapped/" + id + "/events" }

func connect(ctx context.Context, t *testing.T, srv *httptest.Server, id string, lastEventID string) *http.Response {
	t.Helper()
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, srv.URL+"/"+id, nil)
	if err != nil {
		t.Fatal(err)
	}
	if lastEventID != "" {
		req.Header.Set("Last-Event-ID", lastEventID)
	}
	resp, err := srv.Client().Do(req)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = resp.Body.Close() })
	return resp
}

// readFrames reads until the body ends; heartbeat comment lines are counted apart.
func readFrames(t *testing.T, resp *http.Response) (frames []sseFrame, heartbeats int) {
	t.Helper()
	sc := bufio.NewScanner(resp.Body)
	var cur sseFrame
	for sc.Scan() {
		line := sc.Text()
		switch {
		case strings.HasPrefix(line, ": heartbeat"):
			heartbeats++
		case strings.HasPrefix(line, "id: "):
			cur.id = strings.TrimPrefix(line, "id: ")
		case strings.HasPrefix(line, "event: "):
			cur.event = strings.TrimPrefix(line, "event: ")
		case line == "":
			if cur.event != "" {
				frames = append(frames, cur)
			}
			cur = sseFrame{}
		}
	}
	return frames, heartbeats
}

func ids(frames []sseFrame) string {
	parts := make([]string, len(frames))
	for i, f := range frames {
		parts[i] = f.id
	}
	return strings.Join(parts, ",")
}

func TestJobEventsHandler(t *testing.T) {
	t.Run("T-RW-GO-102 replays the published events then streams the next ones", func(t *testing.T) {
		a := newAPI(t, 1)
		srv := routerServer(t, a)
		a.newJob("j")
		a.progress(t, "j", 1)
		a.progress(t, "j", 2)
		ctx, cancel := context.WithTimeout(t.Context(), streamWait)
		defer cancel()
		resp := connect(ctx, t, srv, eventsPath("j"), "")
		a.progress(t, "j", 3) // the subscription exists once the headers arrived
		a.finishWithResult(t, "j")
		frames, _ := readFrames(t, resp)
		if got := ids(frames); got != "1,2,3,4" {
			t.Fatalf("ids %s", got)
		}
		if ct, cc := resp.Header.Get("Content-Type"), resp.Header.Get("Cache-Control"); ct != "text/event-stream" || cc != "no-cache" {
			t.Fatalf("content-type=%q cache-control=%q", ct, cc)
		}
	})

	t.Run("T-RW-GO-103 ends the stream after the result event", func(t *testing.T) {
		a := newAPI(t, 1)
		srv := routerServer(t, a)
		a.newJob("j")
		a.progress(t, "j", 1)
		a.finishWithResult(t, "j")
		ctx, cancel := context.WithTimeout(t.Context(), streamWait)
		defer cancel()
		frames, _ := readFrames(t, connect(ctx, t, srv, eventsPath("j"), ""))
		if len(frames) != 2 || frames[len(frames)-1].event != "result" {
			t.Fatalf("frames %+v", frames)
		}
	})

	t.Run("T-RW-GO-104 sends heartbeat comments while the job is quiet", func(t *testing.T) {
		a := newAPI(t, 1)
		srv, _ := streamServer(t, a, quickInterval)
		a.newJob("j")
		ctx, cancel := context.WithTimeout(t.Context(), streamWait)
		defer cancel()
		resp := connect(ctx, t, srv, "j", "")
		time.AfterFunc(10*quickInterval, func() { a.finishWithResult(t, "j") })
		if _, heartbeats := readFrames(t, resp); heartbeats < 2 {
			t.Fatalf("heartbeats = %d", heartbeats)
		}
	})

	t.Run("T-RW-GO-105 answers 404 job.notFound for an unknown id", func(t *testing.T) {
		rec := newAPI(t, 1).do(t, http.MethodGet, "/api/v1/wrapped/nope/events", "")
		if rec.Code != http.StatusNotFound || problemCode(t, rec) != domain.ErrorCodeJobNotFound {
			t.Fatalf("code=%d", rec.Code)
		}
	})

	t.Run("T-RW-GO-106 drops the subscription and returns when the client leaves", func(t *testing.T) {
		a := newAPI(t, 1)
		srv, done := streamServer(t, a, time.Minute)
		a.newJob("j")
		ctx, cancel := context.WithCancel(t.Context())
		defer cancel()
		connect(ctx, t, srv, "j", "")
		if got := a.store.Subscribers(); got != 1 {
			t.Fatalf("subscribers = %d while connected", got)
		}
		cancel()
		select {
		case <-done:
		case <-time.After(streamWait):
			t.Fatal("handler still running after the client left")
		}
		deadline := time.Now().Add(streamWait)
		for a.store.Subscribers() != 0 {
			if time.Now().After(deadline) {
				t.Fatalf("subscribers = %d after the client left", a.store.Subscribers())
			}
			time.Sleep(quickInterval)
		}
	})

	t.Run("T-RW-GO-107 sends only the events after Last-Event-ID", func(t *testing.T) {
		a := newAPI(t, 1)
		srv := routerServer(t, a)
		a.newJob("j")
		for i := range 4 {
			a.progress(t, "j", i)
		}
		a.finishWithFailure(t, "j")
		ctx, cancel := context.WithTimeout(t.Context(), streamWait)
		defer cancel()
		frames, _ := readFrames(t, connect(ctx, t, srv, eventsPath("j"), strconv.Itoa(3)))
		if got := ids(frames); got != "4,5" {
			t.Fatalf("ids %s", got)
		}
	})
}
