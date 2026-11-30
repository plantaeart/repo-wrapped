package httpapi

import (
	"log/slog"

	"repowrapped/internal/app"
	"repowrapped/internal/port"
)

// Deps is everything the routes need, built once in the composition root.
type Deps struct {
	Providers *app.ProviderRegistry
	Start     *app.StartWrapped
	Cancel    *app.CancelJob
	Store     port.JobStore
	Clock     port.Clock
	Logger    *slog.Logger
}
