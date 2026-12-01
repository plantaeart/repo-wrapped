import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

const DOCKERFILE = join(import.meta.dirname, "../../../../..", "Dockerfile");
const COPY_TARGETS = ["/app/server", "/app/static", "/data"];

/** Instructions of the last stage, comments and blank lines dropped. */
function finalStage(): string[] {
  const lines = readFileSync(DOCKERFILE, "utf8")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l !== "" && !l.startsWith("#"));
  const lastFrom = lines.map((l) => l.startsWith("FROM ")).lastIndexOf(true);
  return lines.slice(lastFrom);
}

it("T-RW-DEV-009 finds a distroless non-root final stage that runs nothing and copies only the binary, the static files and the empty data directory", () => {
  const stage = finalStage();
  expect(stage[0]).toMatch(/^FROM gcr\.io\/distroless\/\S+/);
  expect(stage.some((l) => /^USER\s+(?!root\b|0\b)\S+/.test(l))).toBe(true);
  expect(stage.filter((l) => l.startsWith("RUN "))).toEqual([]);
  const copies = stage.filter((l) => l.startsWith("COPY "));
  expect(copies.length).toBe(COPY_TARGETS.length);
  expect(copies.map((l) => l.split(/\s+/).at(-1))).toEqual(COPY_TARGETS);
});
