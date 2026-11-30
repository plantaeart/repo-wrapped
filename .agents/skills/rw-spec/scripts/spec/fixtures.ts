// Shared by the checker's specs: a temporary repository holding the real template plus the files a test gives.
import { copyFileSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { checkProject } from './check.ts';

export const REAL_TEMPLATE = join(import.meta.dirname, '../../../../../specs/spec-template.yaml');
export const KEYS = new Set(['repo.url.unsupported']);
export const OPTS = { errorKeys: KEYS };

/** A temporary repo: the real template plus the given files. */
export function project(files: Record<string, string> = {}): string {
	const root = mkdtempSync(join(tmpdir(), 'rw-spec-'));
	mkdirSync(join(root, 'specs'), { recursive: true });
	copyFileSync(REAL_TEMPLATE, join(root, 'specs/spec-template.yaml'));
	for (const [path, text] of Object.entries(files)) {
		mkdirSync(dirname(join(root, path)), { recursive: true });
		writeFileSync(join(root, path), text);
	}
	return root;
}

export const SECTIONS = `## Intent

A repo URL resolves to a provider.

## Rules

- R1 When a chat starts, the system shall load none.

## Acceptance

- A1 (R1) Given nothing, When a chat starts, Then none is loaded. [T-RW-DEV-001]
`;

export interface Fm {
	code?: string;
	type?: string;
	status?: string;
	refs?: string[];
	related?: string[];
	tests?: string[];
	extra?: string;
}

export function specText(fm: Fm = {}, body = SECTIONS): string {
	const list = (name: string, values: string[]) =>
		values.length ? `${name}:\n${values.map((v) => `  - ${v}`).join('\n')}\n` : `${name}: []\n`;
	return `---
code: ${fm.code ?? 'S-RW-API-001'}
title: A repo URL resolves to a provider
type: ${fm.type ?? 'API'}
status: ${fm.status ?? 'implemented'}
summary: One line.
${list('refs', fm.refs ?? ['docs/a.md'])}${list('related', fm.related ?? [])}${list('tests', fm.tests ?? ['T-RW-DEV-001'])}${fm.extra ?? ''}---
${body}`;
}

export function removedText(code: string): string {
	return `---
code: ${code}
title: Gone
type: API
status: removed
summary: Gone.
reason: replaced by something else
refs: []
related: []
tests: []
---
`;
}

export const DEV_TEST = `import { it } from 'vitest';\nit('T-RW-DEV-001 loads none', () => {});\n`;

/** A clean project: one implemented spec, its doc and its test. */
export const clean = (extra: Record<string, string> = {}) =>
	project({
		'specs/api/S-RW-API-001.md': specText(),
		'docs/a.md': '# a\n',
		'.agents/skills/a.dev.spec.ts': DEV_TEST,
		...extra
	});

export const rules = (root: string) => checkProject(root, OPTS).map((d) => d.rule);

/** A well-formed test code no test defines; built at run time so no test file of this repo defines it by accident. */
export const MISSING_CODE = ['T-RW', 'DEV', '999'].join('-');
