package httpapi

// StartWrappedRequestDTO is the body of POST /wrapped.
type StartWrappedRequestDTO struct {
	URL   string `json:"url"`
	Login string `json:"login,omitempty"`
}
