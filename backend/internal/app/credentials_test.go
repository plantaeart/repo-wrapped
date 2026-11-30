package app_test

import "repowrapped/internal/port"

func credentials(token string) port.Credentials { return port.Credentials{Token: token} }
