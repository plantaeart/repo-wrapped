package github

import (
	"context"
	"errors"
	"testing"

	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

func TestAuth(t *testing.T) {
	t.Run("T-RW-GO-054 sends the request token as a bearer header", func(t *testing.T) {
		fake := newFakeGitHub(t)
		fake.replay("Repository", "repository.json")
		if _, err := fake.provider("server-default").Repository(context.Background(), testRef(), withToken()); err != nil {
			t.Fatal(err)
		}
		if got := fake.recorded()[0].Authorization; got != "Bearer "+testToken {
			t.Errorf("Authorization = %q", got)
		}
	})

	t.Run("T-RW-GO-055 without a request token the default is sent", func(t *testing.T) {
		fake := newFakeGitHub(t)
		fake.replay("Repository", "repository.json")
		if _, err := fake.provider("server-default").Repository(context.Background(), testRef(), port.Credentials{}); err != nil {
			t.Fatal(err)
		}
		if got := fake.recorded()[0].Authorization; got != "Bearer server-default" {
			t.Errorf("Authorization = %q", got)
		}
	})

	t.Run("T-RW-GO-056 no token at all is refused before any request", func(t *testing.T) {
		fake := newFakeGitHub(t)
		_, err := fake.provider("").Repository(context.Background(), testRef(), port.Credentials{})
		if !errors.Is(err, domain.ErrUnauthorized) {
			t.Fatalf("err = %v", err)
		}
		if n := len(fake.recorded()); n != 0 {
			t.Errorf("server saw %d requests", n)
		}
	})

	t.Run("T-RW-GO-057 a request token is not kept for the next call", func(t *testing.T) {
		fake := newFakeGitHub(t)
		fake.replay("Repository", "repository.json")
		p := fake.provider("")
		if _, err := p.Repository(context.Background(), testRef(), withToken()); err != nil {
			t.Fatal(err)
		}
		if _, err := p.Repository(context.Background(), testRef(), port.Credentials{}); !errors.Is(err, domain.ErrUnauthorized) {
			t.Fatalf("second call err = %v", err)
		}
		if n := len(fake.recorded()); n != 1 {
			t.Errorf("server saw %d requests", n)
		}
	})
}
