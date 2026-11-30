package architecture

import (
	"go/parser"
	"go/token"
	"io/fs"
	"path/filepath"
	"slices"
	"strings"
	"testing"
)

const (
	modulePrefix = "repowrapped/"
	adapterDir   = "internal/adapter"
)

// pkgImports maps a package dir (relative to the module root, slash-separated) to the module imports
// of its non-test files, each as "file -> import".
type pkgImports map[string][]importRef

type importRef struct{ file, path string }

func (r importRef) String() string { return r.file + " imports " + r.path }

func loadImports(t *testing.T) pkgImports {
	t.Helper()
	root := filepath.Join("..", "..")
	result := pkgImports{}
	for _, top := range []string{"internal", "cmd"} {
		err := filepath.WalkDir(filepath.Join(root, top), func(path string, d fs.DirEntry, err error) error {
			if err != nil || d.IsDir() || !strings.HasSuffix(path, ".go") || strings.HasSuffix(path, "_test.go") {
				return err
			}
			file, err := parser.ParseFile(token.NewFileSet(), path, nil, parser.ImportsOnly)
			if err != nil {
				return err
			}
			rel, _ := filepath.Rel(root, path)
			dir := filepath.ToSlash(filepath.Dir(rel))
			for _, imp := range file.Imports {
				p := strings.Trim(imp.Path.Value, `"`)
				if strings.HasPrefix(p, modulePrefix) {
					result[dir] = append(result[dir], importRef{file: filepath.ToSlash(rel), path: strings.TrimPrefix(p, modulePrefix)})
				}
			}
			return nil
		})
		if err != nil {
			t.Fatal(err)
		}
	}
	return result
}

// under reports whether dir is base or a sub-package of it.
func under(dir, base string) bool { return dir == base || strings.HasPrefix(dir, base+"/") }

// forbid fails for every import of a package under dirBase whose path is not allowed by ok.
func forbid(t *testing.T, pkgs pkgImports, dirBase string, ok func(importPath string) bool) {
	t.Helper()
	for dir, refs := range pkgs {
		if !under(dir, dirBase) {
			continue
		}
		for _, r := range refs {
			if !ok(r.path) {
				t.Errorf("%s", r)
			}
		}
	}
}

func allowOnly(prefixes ...string) func(string) bool {
	return func(p string) bool {
		return slices.ContainsFunc(prefixes, func(a string) bool { return under(p, a) })
	}
}

func TestArchitecture(t *testing.T) {
	pkgs := loadImports(t)

	t.Run("T-RW-GO-005 domain imports nothing of the module", func(t *testing.T) {
		forbid(t, pkgs, "internal/domain", allowOnly())
	})

	t.Run("T-RW-GO-006 port imports only domain", func(t *testing.T) {
		forbid(t, pkgs, "internal/port", allowOnly("internal/domain"))
	})

	t.Run("T-RW-GO-007 app and analysis use only domain, port and constants (app also runs analysis)", func(t *testing.T) {
		forbid(t, pkgs, "internal/analysis", allowOnly("internal/domain", "internal/port", "internal/constants"))
		forbid(t, pkgs, "internal/app", allowOnly("internal/domain", "internal/port", "internal/constants", "internal/analysis"))
	})

	t.Run("T-RW-GO-008 an adapter names no sibling adapter", func(t *testing.T) {
		for dir, refs := range pkgs {
			if !under(dir, adapterDir) || dir == adapterDir {
				continue
			}
			self := strings.Join(strings.SplitN(dir, "/", 4)[:3], "/") // internal/adapter/<name>
			for _, r := range refs {
				if under(r.path, adapterDir) && !under(r.path, self) {
					t.Errorf("%s", r)
				}
			}
		}
	})

	t.Run("T-RW-GO-009 only cmd/server imports adapters", func(t *testing.T) {
		for dir, refs := range pkgs {
			if under(dir, adapterDir) || under(dir, "cmd/server") {
				continue
			}
			for _, r := range refs {
				if under(r.path, adapterDir) {
					t.Errorf("%s", r)
				}
			}
		}
	})
}
