package httpapi

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"time"

	"repowrapped/internal/constants"
)

const heartbeatFrame = ": heartbeat\n\n"

// SSEWriter writes Server-Sent Events and flushes after each. Every write gets a fresh deadline, so the server
// WriteTimeout does not cut a long stream while a client that stopped reading still cannot block it forever.
type SSEWriter struct {
	w  http.ResponseWriter
	rc *http.ResponseController
}

// NewSSEWriter sends the stream headers.
func NewSSEWriter(w http.ResponseWriter) (*SSEWriter, error) {
	w.Header().Set(constants.HeaderContentType, constants.ContentTypeSSE)
	w.Header().Set(constants.HeaderCacheControl, constants.CacheControlNoCache)
	w.WriteHeader(http.StatusOK)
	s := &SSEWriter{w: w, rc: http.NewResponseController(w)}
	if err := s.extendDeadline(); err != nil {
		return nil, err
	}
	return s, s.flush()
}

// Write sends one event: id is its sequence number, the event name its type, the data its JSON.
func (s *SSEWriter) Write(event JobEventDTO) error {
	data, err := json.Marshal(event)
	if err != nil {
		return fmt.Errorf("encode event: %w", err)
	}
	return s.send(fmt.Sprintf("id: %d\nevent: %s\ndata: %s\n\n", event.Seq, event.Type, data))
}

// Heartbeat sends a comment line that keeps proxies from closing an idle stream.
func (s *SSEWriter) Heartbeat() error { return s.send(heartbeatFrame) }

func (s *SSEWriter) send(frame string) error {
	if err := s.extendDeadline(); err != nil {
		return err
	}
	if _, err := fmt.Fprint(s.w, frame); err != nil {
		return err
	}
	return s.flush()
}

func (s *SSEWriter) extendDeadline() error {
	if err := s.rc.SetWriteDeadline(time.Now().Add(constants.WriteTimeout)); err != nil && !errors.Is(err, http.ErrNotSupported) {
		return err
	}
	return nil
}

func (s *SSEWriter) flush() error {
	if err := s.rc.Flush(); err != nil && !errors.Is(err, http.ErrNotSupported) {
		return err
	}
	return nil
}
