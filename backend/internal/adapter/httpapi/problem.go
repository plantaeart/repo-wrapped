package httpapi

import "repowrapped/internal/domain"

// Problem is an RFC 9457 error body with a stable machine code.
type Problem struct {
	Type   string           `json:"type"`
	Title  string           `json:"title"`
	Status int              `json:"status"`
	Code   domain.ErrorCode `json:"code"`
	Detail string           `json:"detail,omitempty"`
}
