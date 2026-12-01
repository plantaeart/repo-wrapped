# Deploy

One image holds the Go server and the built web app. It is distroless, runs as a non-root user and has no shell.

## Build and run

```
just docker-build        # docker build -t repo-wrapped:dev .
just docker-run          # http://localhost:8080 (GITHUB_TOKEN from the environment or `gh auth token`)
just docker-up           # compose: read-only root, no capabilities, no-new-privileges, restart unless-stopped
just docker-down
```

## Environment

| Variable | Default | Meaning |
| -------- | ------- | ------- |
| `RW_ADDR` | `:8080` (image: `:8080`) | listen address |
| `RW_LOG_LEVEL` | `info` | `debug`, `info`, `warn`, `error` |
| `RW_LOG_FORMAT` | `text` | `text` or `json` |
| `GITHUB_TOKEN` | empty | server token for GitHub; a caller can send its own in `X-Provider-Token` |
| `RW_STATIC_DIR` | empty (image: `/app/static`) | folder of the built web app; empty serves the API only |
| `RW_DATA_DIR` | `data` (image: `/data`) | folder of the commit history database (`history.db`); created when missing |

## Data volume

The server keeps the commit history of public repositories in `RW_DATA_DIR/history.db`, so a big repository is fetched once and later runs only fetch new commits. The image declares `/data` as a volume owned by the non-root user; `just docker-run` and `just docker-up` mount a named volume there, so the cache survives restarts and the root file system can stay read-only. Without a volume the cache lives as long as the container. Deleting the file is always safe: the next run fetches the history again. Requests that carry their own token never use it.

## Health check

`/app/server healthcheck` calls `GET /api/v1/health` on `RW_ADDR` (a wildcard host becomes `127.0.0.1`) and exits 0 on 200, 1 otherwise. The image `HEALTHCHECK` runs it; no curl is needed. `docker stop` sends SIGTERM and the server drains in-flight requests and jobs (10 s at most).

## What the image does not do

- TLS: terminate it in a reverse proxy.
- Scaling: jobs and results live in memory of one process, and the history database is a local file of one process.
- Per-caller rate limiting: the job capacity limit is global, so one client can take every slot and the server token's GitHub budget. Put a rate-limiting reverse proxy in front.
