package httpapi

import "net/http"

// Route binds a method and a ServeMux path pattern to a handler.
type Route struct {
	Method  string
	Pattern string
	Handler http.Handler
}
