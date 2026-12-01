package domain_test

import (
	"errors"
	"testing"
	"time"

	"repowrapped/internal/domain"
)

func utcDay(y int, m time.Month, d int) time.Time { return time.Date(y, m, d, 0, 0, 0, 0, time.UTC) }

func TestPeriod(t *testing.T) {
	jan1, jan3 := utcDay(2026, 1, 1), utcDay(2026, 1, 3)
	now := time.Date(2026, 1, 10, 12, 0, 0, 0, time.UTC)

	t.Run("T-RW-GO-200 a filter period includes From, excludes Until and is open on a zero side", func(t *testing.T) {
		f := domain.Filter{From: jan1, Until: jan3}
		for at, want := range map[time.Time]bool{jan1.Add(-time.Second): false, jan1: true, jan3.Add(-time.Second): true, jan3: false} {
			if got := f.Contains(at); got != want {
				t.Errorf("%v: got %v", at, got)
			}
		}
		if !(domain.Filter{}).Contains(jan3) || (domain.Filter{}).HasPeriod() || !f.HasPeriod() || !(domain.Filter{Until: jan3}).HasPeriod() {
			t.Error("open filter bounds wrong")
		}
	})

	t.Run("T-RW-GO-201 the request filter ends at the start of the day after To", func(t *testing.T) {
		f := domain.WrappedRequest{Login: "ann", From: jan1, To: jan3}.Filter()
		if f.Login != "ann" || !f.From.Equal(jan1) || !f.Until.Equal(utcDay(2026, 1, 4)) {
			t.Errorf("got %+v", f)
		}
		if got := (domain.WrappedRequest{From: jan1}).Filter(); !got.Until.IsZero() {
			t.Errorf("open To gave Until %v", got.Until)
		}
	})

	t.Run("T-RW-GO-330 refuses a bound before 1970-01-01 or a From after today, accepts the epoch day", func(t *testing.T) {
		for name, req := range map[string]domain.WrappedRequest{
			"year one from": {From: utcDay(1, 2, 1)},
			"year one to":   {To: utcDay(1969, 12, 31)},
			"future from":   {From: utcDay(2026, 1, 11)},
		} {
			if err := req.ValidateAt(now); !errors.Is(err, domain.ErrInvalidPeriod) {
				t.Errorf("%s: got %v", name, err)
			}
		}
		if err := (domain.WrappedRequest{From: domain.MinPeriodDay(), To: domain.MinPeriodDay()}).ValidateAt(now); err != nil {
			t.Errorf("epoch day: got %v", err)
		}
	})

	t.Run("T-RW-GO-202 refuses From after To and a To after today, accepts today", func(t *testing.T) {
		for name, req := range map[string]domain.WrappedRequest{
			"from after to": {From: jan3, To: jan1},
			"future to":     {To: utcDay(2026, 1, 11)},
		} {
			if err := req.ValidateAt(now); !errors.Is(err, domain.ErrInvalidPeriod) {
				t.Errorf("%s: got %v", name, err)
			}
		}
		for name, req := range map[string]domain.WrappedRequest{
			"today as to": {From: jan1, To: utcDay(2026, 1, 10)},
			"one day":     {From: jan1, To: jan1},
			"open":        {},
		} {
			if err := req.ValidateAt(now); err != nil {
				t.Errorf("%s: got %v", name, err)
			}
		}
	})
}
