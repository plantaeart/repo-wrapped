import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { check } from "./web.ts";

const SCRIPT = join(import.meta.dirname, "web.ts");
const REPO_ROOT = join(import.meta.dirname, "../../../../..");
const OXLINT_CONFIG = join(REPO_ROOT, "frontend/.oxlintrc.json");

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "onetype-web-"));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const write = (name: string, text: string) =>
  writeFileSync(join(dir, name), text);

describe("web one-type-per-file checker", () => {
  it("T-RW-DEV-004 exits 1 naming both interfaces of a file", () => {
    write(
      "Two.ts",
      "export interface Foo { a: string }\nexport interface Bar { b: string }\n",
    );
    const run = spawnSync("node", [SCRIPT, dir], { encoding: "utf8" });
    expect(run.status).toBe(1);
    expect(run.stdout).toContain("Foo");
    expect(run.stdout).toContain("Bar");
  });

  it("T-RW-DEV-005 accepts an as-const object with its derived type", () => {
    write(
      "x.ts",
      "export const X = { A: 'a' } as const;\nexport type X = (typeof X)[keyof typeof X];\n",
    );
    expect(check(dir)).toEqual([]);
  });

  it("flags a second component whether it is a function or an arrow function", () => {
    write(
      "Two.tsx",
      "export function A() { return <a />; }\nexport const B = () => <b />;\n",
    );
    expect(check(dir).join("\n")).toMatch(/A, B/);
  });

  it("T-RW-DEV-006 reports nothing on the real frontend tree", () => {
    const run = spawnSync("node", [SCRIPT], {
      cwd: REPO_ROOT,
      encoding: "utf8",
    });
    expect(run.stdout).toBe("");
    expect(run.status).toBe(0);
  });

  it("T-RW-DEV-007 fails the web lint on raw UI text", () => {
    mkdirSync(join(dir, "src"));
    write(
      "src/Raw.tsx",
      "export function Raw() { return <button>Save</button>; }\n",
    );
    const text = spawnSync(
      "oxlint",
      ["-c", OXLINT_CONFIG, "--deny-warnings", join(dir, "src")],
      { encoding: "utf8" },
    );
    expect(text.status).toBe(1);

    write(
      "src/Attr.tsx",
      'export function Attr() { return <img alt="Logo" />; }\n',
    );
    expect(check(join(dir, "src")).join("\n")).toContain("alt");
  });
});
