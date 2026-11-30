package port

import "repowrapped/internal/domain"

// ResultCache keeps finished Wrapped for a short time.
type ResultCache interface {
	Get(key string) (domain.Wrapped, bool)
	Put(key string, wrapped domain.Wrapped)
}
