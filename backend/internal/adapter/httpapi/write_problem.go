package httpapi

import (
	"net/http"

	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
)

// WriteProblem writes an application/problem+json error.
func WriteProblem(w http.ResponseWriter, status int, code domain.ErrorCode, detail string) {
	writeBody(w, status, constants.ContentTypeProblem, Problem{
		Type:   constants.ProblemTypeBlank,
		Title:  http.StatusText(status),
		Status: status,
		Code:   code,
		Detail: detail,
	})
}
