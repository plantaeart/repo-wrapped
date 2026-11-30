FROM oven/bun:1 AS web
WORKDIR /web
COPY frontend/package.json frontend/bun.lock ./
RUN bun install --frozen-lockfile
COPY frontend/ ./
RUN bun run build

FROM golang:1.27 AS api
WORKDIR /src
COPY backend/go.mod backend/go.sum ./
RUN go mod download
COPY backend/ ./
RUN CGO_ENABLED=0 go build -trimpath -ldflags='-s -w' -o /out/server ./cmd/server

FROM gcr.io/distroless/static-debian13:nonroot
COPY --from=api /out/server /app/server
COPY --from=web /web/dist /app/static
ENV RW_ADDR=:8080 RW_STATIC_DIR=/app/static
USER nonroot
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s CMD ["/app/server","healthcheck"]
ENTRYPOINT ["/app/server"]
