import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";

const REPO_ROOT = join(import.meta.dirname, "../../../../..");
const GENERATOR = join(REPO_ROOT, "node_modules/.bin/openapi-typescript");
const CONTRACT = join(REPO_ROOT, "backend/api/openapi.yaml");
const COMMITTED = join(REPO_ROOT, "frontend/src/shared/api/schema.d.ts");

it("T-RW-DEV-008 finds the committed schema.d.ts identical to what the generator produces", () => {
  const dir = mkdtempSync(join(tmpdir(), "schema-fresh-"));
  try {
    const out = join(dir, "schema.d.ts");
    const run = spawnSync(GENERATOR, [CONTRACT, "-o", out], { encoding: "utf8" });
    expect(run.status, run.stderr).toBe(0);
    expect(readFileSync(COMMITTED, "utf8")).toBe(readFileSync(out, "utf8"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
