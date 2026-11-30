package github

import (
	"strings"
	"time"

	"repowrapped/internal/domain"
)

type commitNode struct {
	OID             string    `json:"oid"`
	MessageHeadline string    `json:"messageHeadline"`
	CommittedDate   time.Time `json:"committedDate"`
	Additions       int       `json:"additions"`
	Deletions       int       `json:"deletions"`
	Author          struct {
		Name  string `json:"name"`
		Email string `json:"email"`
		User  *struct {
			Login string `json:"login"`
		} `json:"user"`
	} `json:"author"`
}

// toCommit identifies the author by the linked login, else by the lower-case email.
func (n commitNode) toCommit() domain.Commit {
	c := domain.Commit{
		SHA:         n.OID,
		Headline:    n.MessageHeadline,
		AuthorName:  n.Author.Name,
		CommittedAt: n.CommittedDate.UTC(),
		Additions:   n.Additions,
		Deletions:   n.Deletions,
	}
	if n.Author.User != nil {
		c.AuthorLogin = n.Author.User.Login
		c.AuthorID = strings.ToLower(c.AuthorLogin)
	} else {
		c.AuthorID = strings.ToLower(n.Author.Email)
	}
	return c
}
