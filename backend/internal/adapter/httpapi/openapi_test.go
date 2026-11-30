package httpapi_test

import (
	"os"
	"slices"
	"strings"
	"testing"

	"gopkg.in/yaml.v3"

	"repowrapped/internal/adapter/httpapi"
	"repowrapped/internal/domain"
)

const contractPath = "../../../api/openapi.yaml"

type contract struct {
	Paths      map[string]map[string]yaml.Node `yaml:"paths"`
	Components struct {
		Schemas struct {
			ErrorCode struct {
				Enum []string `yaml:"enum"`
			} `yaml:"ErrorCode"`
		} `yaml:"schemas"`
	} `yaml:"components"`
}

func loadContract(t *testing.T, raw []byte) contract {
	t.Helper()
	var c contract
	if err := yaml.Unmarshal(raw, &c); err != nil {
		t.Fatal(err)
	}
	return c
}

// operations lists "METHOD path" for every operation the contract describes.
func (c contract) operations() []string {
	httpMethods := []string{"get", "put", "post", "delete", "options", "head", "patch", "trace"}
	var ops []string
	for path, item := range c.Paths {
		for method := range item {
			if slices.Contains(httpMethods, method) {
				ops = append(ops, strings.ToUpper(method)+" "+path)
			}
		}
	}
	return ops
}

func routeOperations() []string {
	var ops []string
	for _, r := range httpapi.Routes(httpapi.Deps{}) {
		ops = append(ops, r.Method+" "+r.Pattern)
	}
	return ops
}

// diff names what the router serves and the contract lacks, and the other way round.
func diff(routes, documented []string) []string {
	var problems []string
	for _, op := range routes {
		if !slices.Contains(documented, op) {
			problems = append(problems, "missing from the contract: "+op)
		}
	}
	for _, op := range documented {
		if !slices.Contains(routes, op) {
			problems = append(problems, "no route serves: "+op)
		}
	}
	slices.Sort(problems)
	return problems
}

func TestOpenAPIContract(t *testing.T) {
	t.Run("T-RW-GO-123 the contract and the router describe the same operations", func(t *testing.T) {
		raw, err := os.ReadFile(contractPath)
		if err != nil {
			t.Fatal(err)
		}
		if problems := diff(routeOperations(), loadContract(t, raw).operations()); len(problems) > 0 {
			t.Fatal(strings.Join(problems, "\n"))
		}
	})

	t.Run("T-RW-GO-124 reports an operation no route serves and a route the contract lacks", func(t *testing.T) {
		extra := loadContract(t, []byte("paths:\n  /api/v1/ghost:\n    get: {}\n"))
		problems := diff(routeOperations(), extra.operations())
		if !slices.Contains(problems, "no route serves: GET /api/v1/ghost") || !slices.Contains(problems, "missing from the contract: GET /api/v1/health") {
			t.Fatalf("problems %q", problems)
		}
	})

	t.Run("T-RW-GO-125 the ErrorCode enum holds every Go error code", func(t *testing.T) {
		raw, err := os.ReadFile(contractPath)
		if err != nil {
			t.Fatal(err)
		}
		var want []string
		for _, c := range domain.ErrorCodeValues() {
			want = append(want, string(c))
		}
		got := loadContract(t, raw).Components.Schemas.ErrorCode.Enum
		slices.Sort(want)
		slices.Sort(got)
		if !slices.Equal(got, want) {
			t.Fatalf("contract %v, Go %v", got, want)
		}
	})
}
