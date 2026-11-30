package main

import (
	"bytes"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func runOn(t *testing.T, files map[string]string) (int, string) {
	t.Helper()
	dir := t.TempDir()
	for name, src := range files {
		if err := os.WriteFile(filepath.Join(dir, name), []byte(src), 0o600); err != nil {
			t.Fatal(err)
		}
	}
	var out, errOut bytes.Buffer
	code := run([]string{dir}, &out, &errOut)
	return code, out.String() + errOut.String()
}

func TestOneType(t *testing.T) {
	t.Run("T-RW-GO-001 reports a file declaring two types", func(t *testing.T) {
		code, out := runOn(t, map[string]string{"two.go": "package p\ntype A struct{}\ntype B struct{}\n"})
		if code != 1 || !strings.Contains(out, "two.go") || !strings.Contains(out, "A") || !strings.Contains(out, "B") {
			t.Fatalf("code=%d out=%q", code, out)
		}
	})

	t.Run("T-RW-GO-002 accepts an enum type with its consts and parser", func(t *testing.T) {
		src := "package p\ntype Provider string\nconst (\n\tGitHub Provider = \"github\"\n\tGitLab Provider = \"gitlab\"\n)\nfunc ParseProvider(s string) Provider { return Provider(s) }\n"
		if code, out := runOn(t, map[string]string{"provider.go": src}); code != 0 || out != "" {
			t.Fatalf("code=%d out=%q", code, out)
		}
	})

	t.Run("T-RW-GO-003 ignores test files", func(t *testing.T) {
		src := "package p\ntype A struct{}\ntype B struct{}\ntype C struct{}\n"
		if code, out := runOn(t, map[string]string{"x_test.go": src}); code != 0 || out != "" {
			t.Fatalf("code=%d out=%q", code, out)
		}
	})

	t.Run("T-RW-GO-004 accepts the real backend tree", func(t *testing.T) {
		var out, errOut bytes.Buffer
		if code := run([]string{"../.."}, &out, &errOut); code != 0 {
			t.Fatalf("code=%d out=%q err=%q", code, out.String(), errOut.String())
		}
	})
}
