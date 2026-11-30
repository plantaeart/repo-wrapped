package port

const redactedToken = "[redacted]"

// Credentials are the caller's provider credentials; the token never reaches a log or a string.
type Credentials struct {
	Token string
}

// String redacts the token.
func (c Credentials) String() string {
	if c.Token == "" {
		return "Credentials{}"
	}
	return "Credentials{Token:" + redactedToken + "}"
}

// GoString redacts the token for %#v.
func (c Credentials) GoString() string { return c.String() }
