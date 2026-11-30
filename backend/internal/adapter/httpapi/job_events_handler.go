package httpapi

import (
	"net/http"
	"strconv"
	"time"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

// JobEventsHandler streams a job's events over SSE: the history after Last-Event-ID, then the live ones, ending
// with the terminal event. A comment line goes out every heartbeat while the job is quiet.
func JobEventsHandler(store port.JobStore, problems *ProblemMapper, heartbeat time.Duration) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		afterSeq, _ := strconv.Atoi(r.Header.Get(constants.HeaderLastEventID)) // absent or garbage: from the start
		events, err := store.Subscribe(r.Context(), domain.JobID(r.PathValue(constants.PathParamID)), afterSeq)
		if err != nil {
			problems.Write(w, err)
			return
		}
		stream, err := NewSSEWriter(w)
		if err != nil {
			return
		}
		ticker := time.NewTicker(heartbeat)
		defer ticker.Stop()
		for {
			select {
			case <-r.Context().Done():
				return
			case event, ok := <-events:
				if !ok || stream.Write(newJobEventDTO(event)) != nil {
					return
				}
			case <-ticker.C:
				if stream.Heartbeat() != nil {
					return
				}
			}
		}
	})
}
