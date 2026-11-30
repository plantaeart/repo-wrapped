import { readdirSync, readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import type { Diagnostic } from './parse.ts';
import { testCodeFormat, type Template } from './template.ts';

export interface TestDef {
	code: string;
	file: string;
	line: number;
	/** The test is skipped, todo or fixme: it does not prove anything. */
	skipped: boolean;
}

export interface TestFile {
	file: string;
	kind: string;
	/** Test codes that open a title in this file. */
	codes: number;
	/** `it(` / `test(` calls (tagged or not). */
	tests: number;
}

export interface TestScan {
	defs: TestDef[];
	files: TestFile[];
	diagnostics: Diagnostic[];
}

export const SKIP_DIRS = new Set([
	'node_modules',
	'.git',
	'.direnv',
	'build',
	'target',
	'test-results',
	'__screenshots__'
]);

export function walk(root: string, dir: string, out: string[]): void {
	let entries;
	try {
		entries = readdirSync(join(root, dir), { withFileTypes: true });
	} catch {
		return; // a root that does not exist in this repo
	}
	for (const e of entries) {
		const path = posix.join(dir, e.name);
		if (e.isDirectory()) {
			if (!SKIP_DIRS.has(e.name)) walk(root, path, out);
		} else out.push(path);
	}
}

/** The kind of test file `file` is, by the template's roots and suffixes; undefined when it is no test file. */
export function kindOfFile(template: Template, file: string): string | undefined {
	return Object.entries(template.testCode.kinds).find(
		([, k]) =>
			k.roots.some((r) => file.startsWith(`${r}/`)) &&
			[k.suffix].flat().some((s) => file.endsWith(s)) &&
			!(k.excludeSuffix && file.endsWith(k.excludeSuffix))
	)?.[0];
}

/** `it.skip(`, `test.fixme(`, `xit(`, `describe.todo(` ... right before the title: the test does not run. */
const SKIPPED = /\b(?:(?:it|test|describe)\.(?:skip|todo|fixme)|xit|xdescribe)\s*\(\s*$/;
/** Any `it(` or `test(` call, with its modifiers: tells a test file from a helper. */
const TEST_CALL = /\b(?:it|test)(?:\.[a-z]+)?\s*\(/g;
/** `describe.skip(`, `test.describe.todo(`, `xdescribe(` ... at the start of a line: the whole group does not run. */
const SKIPPED_GROUP = /^([ \t]*)(?:(?:test\.)?describe\.(?:skip|todo|fixme)|xdescribe)\s*\(/gm;

/**
 * Character ranges of the skipped groups of a test file. Prettier-formatted code closes a block with `}` at the
 * indentation of the line that opened it, so the group ends at the next line starting with that indentation and `}`.
 */
function skippedGroups(text: string): [number, number][] {
	const ranges: [number, number][] = [];
	for (const m of text.matchAll(SKIPPED_GROUP)) {
		const lineEnd = text.indexOf('\n', m.index);
		const opening = text.slice(m.index, lineEnd < 0 ? text.length : lineEnd);
		if (!/\{\s*$/.test(opening)) continue; // a one-line group holds no other test
		const from = m.index + m[0].length;
		const end = text.slice(from).search(new RegExp(`^${m[1]}\\}`, 'm'));
		ranges.push([m.index, end < 0 ? text.length : from + end]);
	}
	return ranges;
}

/**
 * Finds every test code defined in a test file: a code that opens a string literal (`it('T-RW-DEV-014 ...')`).
 * A code in a comment, or inside a longer string, only mentions a test and is not a definition.
 */
export function scanTests(root: string, template: Template): TestScan {
	const roots = new Set(Object.values(template.testCode.kinds).flatMap((k) => k.roots));
	const paths: string[] = [];
	for (const r of roots) walk(root, r, paths);
	paths.sort();

	const format = testCodeFormat(template);
	const literal = new RegExp(`(['"\`])(${template.testCode.prefix}-[A-Z0-9]+-\\d+)(?![\\w-])`, 'g');
	const scan: TestScan = { defs: [], files: [], diagnostics: [] };
	for (const file of paths) {
		const kind = kindOfFile(template, file);
		if (!kind) continue;
		const text = readFileSync(join(root, file), 'utf8');
		let codes = 0;
		const groups = skippedGroups(text);
		for (const m of text.matchAll(literal)) {
			const code = m[2]!;
			const line = text.slice(0, m.index).split('\n').length;
			const before = text.slice(Math.max(0, m.index - 40), m.index); // prettier may wrap the title below `it.skip(`
			const parts = format.exec(code);
			if (!parts)
				scan.diagnostics.push({
					file,
					line,
					rule: 'test-code-format',
					message: `${code} is not a valid test code`
				});
			else if (parts[1] !== kind)
				scan.diagnostics.push({
					file,
					line,
					rule: 'test-kind',
					message: `${code} is a ${parts[1]} code but this is a ${kind} test file`
				});
			scan.defs.push({
				code,
				file,
				line,
				skipped:
					SKIPPED.test(before) || groups.some(([from, to]) => m.index >= from && m.index < to)
			});
			codes++;
		}
		scan.files.push({ file, kind, codes, tests: [...text.matchAll(TEST_CALL)].length });
	}
	return scan;
}
