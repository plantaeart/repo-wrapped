package memory_test

import (
	"testing"
	"time"

	"repowrapped/internal/adapter/memory"
	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
	"repowrapped/internal/testdoubles"
)

func TestResultCache(t *testing.T) {
	clock := &testdoubles.FixedClock{Time: epoch()}
	cache := memory.NewResultCache(clock)
	cache.Put("k", domain.Wrapped{Partial: true})
	if got, ok := cache.Get("k"); !ok || !got.Partial {
		t.Fatalf("got %+v, %v", got, ok)
	}
	clock.Time = epoch().Add(constants.ResultCacheTTL + time.Second)
	if _, ok := cache.Get("k"); ok {
		t.Fatal("entry outlived its time")
	}
}
