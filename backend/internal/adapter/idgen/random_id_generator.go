// Package idgen makes job ids.
package idgen

import (
	"crypto/rand"
	"encoding/hex"

	"repowrapped/internal/domain"
	"repowrapped/internal/port"
)

const idBytes = 16

// RandomIDGenerator makes 128-bit random ids.
type RandomIDGenerator struct{}

var _ port.IDGenerator = RandomIDGenerator{}

func (RandomIDGenerator) NewJobID() domain.JobID {
	b := make([]byte, idBytes)
	_, _ = rand.Read(b) // never fails since Go 1.24: it crashes the program instead
	return domain.JobID(hex.EncodeToString(b))
}
