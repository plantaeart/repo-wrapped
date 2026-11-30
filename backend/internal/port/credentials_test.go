package port_test

import (
	"fmt"
	"strings"
	"testing"

	"repowrapped/internal/port"
)

func TestCredentialsNeverPrintTheToken(t *testing.T) {
	c := port.Credentials{Token: "ghp_secret"}
	for _, verb := range []string{"%v", "%+v", "%#v", "%s"} {
		if got := fmt.Sprintf(verb, c); strings.Contains(got, "ghp_secret") {
			t.Errorf("%s leaked the token: %s", verb, got)
		}
	}
}
