package httpapi

// StartWrappedRequestDTO is the body of POST /wrapped. From and To are YYYY-MM-DD days.
type StartWrappedRequestDTO struct {
	URL   string `json:"url"`
	Login string `json:"login,omitempty"`
	From  string `json:"from,omitempty"`
	To    string `json:"to,omitempty"`
}
