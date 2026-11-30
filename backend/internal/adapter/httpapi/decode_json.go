package httpapi

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
)

// decodeJSON reads the whole body (at most MaxBodyBytes) as exactly one JSON value without unknown fields.
// It returns domain.ErrBodyTooLarge or domain.ErrInvalidBody.
func decodeJSON(w http.ResponseWriter, r *http.Request, dst any) error {
	data, err := io.ReadAll(http.MaxBytesReader(w, r.Body, constants.MaxBodyBytes))
	if err != nil {
		var tooLarge *http.MaxBytesError
		if errors.As(err, &tooLarge) {
			return fmt.Errorf("%w: limit is %d bytes", domain.ErrBodyTooLarge, tooLarge.Limit)
		}
		return fmt.Errorf("%w: %w", domain.ErrInvalidBody, err)
	}
	dec := json.NewDecoder(bytes.NewReader(data))
	dec.DisallowUnknownFields()
	if err := dec.Decode(dst); err != nil {
		return fmt.Errorf("%w: %w", domain.ErrInvalidBody, err)
	}
	if _, err := dec.Token(); !errors.Is(err, io.EOF) {
		return fmt.Errorf("%w: more than one JSON value", domain.ErrInvalidBody)
	}
	return nil
}
