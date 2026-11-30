package github

import (
	"context"
	"testing"
)

func TestLanguages(t *testing.T) {
	t.Run("T-RW-GO-047 gives the share by size, largest first", func(t *testing.T) {
		fake := newFakeGitHub(t)
		fake.reply("Languages", `{"data":{"repository":{"languages":{"edges":[
			{"size":600,"node":{"name":"Go"}},{"size":300,"node":{"name":"TypeScript"}},{"size":100,"node":{"name":"CSS"}}]}}}}`)
		got, err := fake.provider("").Languages(context.Background(), testRef(), withToken())
		if err != nil || len(got) != 3 {
			t.Fatalf("got %v err=%v", got, err)
		}
		wantNames, wantPercent := []string{"Go", "TypeScript", "CSS"}, []float64{60, 30, 10}
		for i, l := range got {
			if l.Name != wantNames[i] || l.Percent != wantPercent[i] {
				t.Errorf("language %d: %+v", i, l)
			}
		}

		fake = newFakeGitHub(t)
		fake.replay("Languages", "languages.json")
		got, err = fake.provider("").Languages(context.Background(), testRef(), withToken())
		if err != nil || len(got) != 2 || got[0].Name != "HTML" || got[0].Bytes != 355 {
			t.Fatalf("recorded: got %v err=%v", got, err)
		}
	})

	t.Run("T-RW-GO-048 no language data gives an empty list and no error", func(t *testing.T) {
		fake := newFakeGitHub(t)
		fake.reply("Languages", `{"data":{"repository":{"languages":{"edges":[]}}}}`)
		got, err := fake.provider("").Languages(context.Background(), testRef(), withToken())
		if err != nil || len(got) != 0 {
			t.Fatalf("got %v err=%v", got, err)
		}

		fake = newFakeGitHub(t) // zero-byte languages must not divide by zero
		fake.reply("Languages", `{"data":{"repository":{"languages":{"edges":[{"size":0,"node":{"name":"Empty"}}]}}}}`)
		got, err = fake.provider("").Languages(context.Background(), testRef(), withToken())
		if err != nil || len(got) != 0 {
			t.Fatalf("zero total: got %v err=%v", got, err)
		}
	})
}
