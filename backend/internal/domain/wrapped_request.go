package domain

// WrappedRequest is what a caller asks for. The provider token travels apart from it and is never stored.
type WrappedRequest struct {
	RepoURL string
	Login   string
}

// Filter is the analysis filter the request asks for.
func (r WrappedRequest) Filter() Filter { return Filter{Login: r.Login} }
