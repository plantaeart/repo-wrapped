package main

import (
	"fmt"
	"strings"
)

// Violation is a file that declares more than one type.
type Violation struct {
	File  string
	Types []string
}

func (v Violation) String() string {
	return fmt.Sprintf("%s: declares %d types: %s", v.File, len(v.Types), strings.Join(v.Types, ", "))
}
