package github

import (
	"context"

	"repowrapped/internal/port"
)

// paginate follows the cursor until the history ends or opts.Limit (zero or less: no cap) is reached;
// truncated says items were left out. The context is checked before every page.
func paginate[T any](ctx context.Context, opts port.FetchOptions, fetch func(after string) (page[T], error)) (items []T, truncated bool, err error) {
	var after string
	for {
		if err := ctx.Err(); err != nil {
			return nil, false, err
		}
		pg, err := fetch(after)
		if err != nil {
			return nil, false, err
		}
		nodes := pg.items
		if opts.Limit > 0 && len(items)+len(nodes) > opts.Limit {
			nodes = nodes[:opts.Limit-len(items)]
			truncated = true
		}
		items = append(items, nodes...)
		if opts.OnPage != nil {
			opts.OnPage(len(items))
		}
		switch {
		case truncated:
			return items, true, nil
		case !pg.hasNext || len(pg.items) == 0: // an empty page ends the read, never loops
			return items, false, nil
		case opts.Limit > 0 && len(items) == opts.Limit:
			return items, true, nil
		}
		after = pg.cursor
	}
}
