// Web twin of backend/tools/onetype (S-RW-DEV-004): a non-test .ts/.tsx file declares one type or component, and no
// visible text sits in a JSX attribute (oxlint's jsx-no-literals flags JSX children only, or every attribute).
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseSync } from "oxc-parser";

const EXIT_VIOLATIONS = 1;
const EXIT_USAGE = 2;
const DEFAULT_DIR = "frontend/src";
const SOURCE = /\.tsx?$/;
const TEST_FILE = /\.(test|spec)\.tsx?$|\.d\.ts$/;
const PASCAL_CASE = /^[A-Z][A-Za-z0-9]*$/;
/** JSX attributes that carry text a user reads. */
const VISIBLE_TEXT_ATTRIBUTES = new Set([
  "title",
  "alt",
  "placeholder",
  "aria-label",
  "aria-description",
  "label",
]);

interface Node {
  type: string;
  start: number;
  [key: string]: unknown;
}

const isNode = (value: unknown): value is Node =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as Node).type === "string";

/** Every node under `root`, root included. */
function* descendants(root: unknown): Generator<Node> {
  if (Array.isArray(root)) {
    for (const item of root) yield* descendants(item);
  } else if (isNode(root)) {
    yield root;
    for (const value of Object.values(root)) yield* descendants(value);
  }
}

const hasJsx = (root: unknown): boolean =>
  descendants(root).some(
    (n) => n.type === "JSXElement" || n.type === "JSXFragment",
  );

const nameOf = (node: Node | undefined): string | undefined =>
  isNode(node?.id) && typeof node.id.name === "string"
    ? node.id.name
    : undefined;

/** Names of the types and components a top-level statement declares. */
function declared(statement: Node): { types: string[]; components: string[] } {
  const out = { types: [] as string[], components: [] as string[] };
  const exported = statement.type.startsWith("Export");
  const node =
    exported && isNode(statement.declaration)
      ? statement.declaration
      : statement;
  const name = nameOf(node);
  switch (node.type) {
    case "TSInterfaceDeclaration":
    case "TSTypeAliasDeclaration":
    case "ClassDeclaration":
    case "TSEnumDeclaration":
      if (name) out.types.push(name);
      break;
    case "FunctionDeclaration":
      if (exported && name && PASCAL_CASE.test(name) && hasJsx(node))
        out.components.push(name);
      break;
    case "VariableDeclaration":
      for (const d of node.declarations as Node[]) {
        const id =
          isNode(d.id) && typeof d.id.name === "string" ? d.id.name : undefined;
        const init = d.init;
        const isFunction =
          isNode(init) &&
          (init.type === "ArrowFunctionExpression" ||
            init.type === "FunctionExpression");
        if (
          exported &&
          id &&
          PASCAL_CASE.test(id) &&
          isFunction &&
          hasJsx(init)
        )
          out.components.push(id);
      }
      break;
  }
  return out;
}

const lineOf = (text: string, offset: number): number =>
  text.slice(0, offset).split("\n").length;

export function checkSource(file: string, text: string): string[] {
  const { program } = parseSync(file, text, {
    lang: file.endsWith(".tsx") ? "tsx" : "ts",
  });
  const violations: string[] = [];

  const entities = new Set<string>();
  for (const statement of program.body as unknown as Node[]) {
    const { types, components } = declared(statement);
    for (const name of [...types, ...components]) entities.add(name);
  }
  if (entities.size > 1)
    violations.push(
      `${file}: declares ${entities.size} types or components: ${[...entities].join(", ")}`,
    );

  for (const node of descendants(program.body)) {
    if (node.type !== "JSXAttribute") continue;
    const attribute = isNode(node.name) ? node.name.name : undefined;
    const value = node.value;
    if (
      typeof attribute !== "string" ||
      !isNode(value) ||
      value.type !== "Literal"
    )
      continue;
    if (VISIBLE_TEXT_ATTRIBUTES.has(attribute))
      violations.push(
        `${file}:${lineOf(text, node.start)}: raw text in the ${attribute} attribute, use a message key`,
      );
  }
  return violations;
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory())
      return e.name === "node_modules" ? [] : sourceFiles(path);
    return SOURCE.test(e.name) && !TEST_FILE.test(e.name) ? [path] : [];
  });
}

/** The violations of every non-test source file under `dir`. */
export function check(dir: string): string[] {
  return sourceFiles(dir).flatMap((file) =>
    checkSource(file, readFileSync(file, "utf8")),
  );
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  if (args.length > 1) {
    console.error("usage: web.ts [dir]");
    process.exit(EXIT_USAGE);
  }
  const violations = check(args[0] ?? DEFAULT_DIR);
  for (const v of violations) console.log(v);
  process.exit(violations.length > 0 ? EXIT_VIOLATIONS : 0);
}
