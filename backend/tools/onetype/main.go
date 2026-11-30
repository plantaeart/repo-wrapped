// Command onetype fails when a non-test Go file declares more than one type.
package main

import (
	"fmt"
	"io"
	"os"
)

const (
	exitViolations = 1
	exitUsage      = 2
)

func main() {
	os.Exit(run(os.Args[1:], os.Stdout, os.Stderr))
}

func run(args []string, stdout, stderr io.Writer) int {
	if len(args) != 1 {
		fmt.Fprintln(stderr, "usage: onetype <dir>")
		return exitUsage
	}
	violations, err := check(args[0])
	if err != nil {
		fmt.Fprintln(stderr, err)
		return exitUsage
	}
	for _, v := range violations {
		fmt.Fprintln(stdout, v)
	}
	if len(violations) > 0 {
		return exitViolations
	}
	return 0
}
