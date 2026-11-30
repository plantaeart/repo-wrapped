package analysis

import (
	"testing"

	"repowrapped/internal/domain"
)

func TestLanguages(t *testing.T) {
	t.Run("five or fewer languages add no other entry", func(t *testing.T) {
		got, err := Languages{}.Compute(Input{Languages: []domain.LanguageShare{{Name: "TS", Bytes: 1, Percent: 20}, {Name: "Go", Bytes: 4, Percent: 80}}})
		if err != nil {
			t.Fatal(err)
		}
		langs := got.Payload.(domain.LanguagesHighlight).Languages
		if len(langs) != 2 || langs[0].Name != "Go" {
			t.Errorf("got %+v", langs)
		}
	})

	t.Run("T-RW-GO-082 lists five and groups the rest as other", func(t *testing.T) {
		shares := []domain.LanguageShare{
			{Name: "Go", Bytes: 40, Percent: 40}, {Name: "TS", Bytes: 20, Percent: 20},
			{Name: "CSS", Bytes: 10, Percent: 10}, {Name: "Nix", Bytes: 10, Percent: 10},
			{Name: "Make", Bytes: 8, Percent: 8}, {Name: "HTML", Bytes: 6, Percent: 6},
			{Name: "Sh", Bytes: 4, Percent: 4}, {Name: "SQL", Bytes: 2, Percent: 2},
		}
		got, err := Languages{}.Compute(Input{Languages: shares})
		if err != nil {
			t.Fatal(err)
		}
		langs := got.Payload.(domain.LanguagesHighlight).Languages
		if len(langs) != 6 {
			t.Fatalf("got %d entries: %+v", len(langs), langs)
		}
		other := langs[5]
		if other.Name != "other" || other.Bytes != 12 || other.Percent != 12 {
			t.Errorf("other: %+v", other)
		}
		if langs[0].Name != "Go" {
			t.Errorf("first: %+v", langs[0])
		}
	})
}
