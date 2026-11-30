import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadProject, namedTests, type Options, type Project } from './check.ts';
import { generatedFiles } from './index.ts';

const load = (root: string, opts: Options): Project => loadProject(root, opts);

export function writeIndex(root: string, opts: Options): void {
	for (const { file, text } of generatedFiles(load(root, opts)))
		writeFileSync(join(root, file), text);
}

/**
 * Regenerates INDEX.md and TESTS.md in memory and compares them with the files: proves they are exactly what the specs
 * generate (nothing hand-edited, nothing stale). The message names the first file and line that differ.
 */
export function checkIndex(root: string, opts: Options): { ok: boolean; message: string } {
	const files = generatedFiles(load(root, opts));
	for (const { file, text } of files) {
		const path = join(root, file);
		if (!existsSync(path))
			return { ok: false, message: `${file} is missing: run \`just spec index\`` };
		const have = readFileSync(path, 'utf8').split('\n');
		const want = text.split('\n');
		const at = have.findIndex((line, i) => line !== want[i]);
		if (at < 0 && have.length === want.length) continue;
		const line = at < 0 ? Math.min(have.length, want.length) : at;
		return {
			ok: false,
			message: `${file} differs from what the specs generate at line ${line + 1}:\n  file:      ${have[line] ?? '(end of file)'}\n  generated: ${want[line] ?? '(end of file)'}\nrun \`just spec index\``
		};
	}
	return { ok: true, message: `${files.map((f) => f.file).join(' and ')} match the specs` };
}

/** YAML scalar: plain when safe, otherwise a JSON string (valid YAML). */
const scalar = (text: string) =>
	/^[A-Za-z0-9(][^:#]*$/.test(text) && !text.endsWith(' ') ? text : JSON.stringify(text);

function nextNumber(codes: Iterable<string>, pattern: RegExp, digits: number): string {
	let max = 0;
	for (const c of codes) max = Math.max(max, Number(pattern.exec(c)?.[1] ?? 0));
	return String(max + 1).padStart(digits, '0');
}

/** Creates the next spec of `type` as a valid draft and returns its path. */
export function newSpec(root: string, type: string, title: string, opts: Options): string {
	const project = load(root, opts);
	const { template } = project;
	const def = template.types[type];
	if (!def) throw new Error(`unknown type ${type} (${Object.keys(template.types).join(', ')})`);
	const prefix = `${template.specCode.prefix}-${type}-`;
	const number = nextNumber(
		project.specs.map((s) => s.rawCode ?? ''),
		new RegExp(`^${prefix}(\\d+)$`),
		template.specCode.minDigits
	);
	const code = `${prefix}${number}`;
	const file = `specs/${def.dir}/${code}.md`;
	const initial = Object.keys(template.statuses)[0]!;
	const text = `---
code: ${code}
title: ${scalar(title)}
type: ${type}
status: ${initial}
summary: "<fill: one line, what this spec guarantees>"
refs: []
related: []
tests: []
---

## Intent

<fill: what this capability is and why, in one to three sentences>

## Rules

- R1 <fill: When/If ..., the system shall ...>

## Acceptance

- A1 (R1) <fill: Given ..., When ..., Then ...>
`;
	mkdirSync(join(root, 'specs', def.dir), { recursive: true });
	writeFileSync(join(root, file), text, { flag: 'wx' });
	writeIndex(root, opts);
	return file;
}

/** The next free test code of a kind, over the tests that exist and the codes specs already plan. */
export function nextTestCode(root: string, kind: string, opts: Options): string {
	const project = load(root, opts);
	const { template } = project;
	if (!(kind in template.testCode.kinds))
		throw new Error(
			`unknown test kind ${kind} (${Object.keys(template.testCode.kinds).join(', ')})`
		);
	const prefix = `${template.testCode.prefix}-${kind}-`;
	const codes = [...project.tests.defs.map((d) => d.code), ...project.specs.flatMap(namedTests)];
	return `${prefix}${nextNumber(codes, new RegExp(`^${prefix}(\\d+)$`), template.testCode.minDigits)}`;
}

function find(project: Project, code: string) {
	const spec = project.specs.find((s) => s.rawCode === code);
	if (!spec?.fm) throw new Error(`no readable spec ${code}`);
	return spec as typeof spec & { fm: NonNullable<typeof spec.fm> };
}

/** A spec's full text, then one line for each related spec. */
export function showSpec(root: string, code: string, opts: Options): string {
	const project = load(root, opts);
	const spec = find(project, code);
	const related = spec.fm.related
		.map((c) => project.specs.find((s) => s.rawCode === c)?.fm)
		.filter((fm) => !!fm);
	const lines = related.map((fm) => `- ${fm.code} [${fm.status}] ${fm.title}: ${fm.summary}`);
	return `${spec.text.trimEnd()}\n${lines.length ? `\n## Related specs\n\n${lines.join('\n')}\n` : ''}`;
}

/** For each path, the live specs whose `refs` name it or a folder holding it. */
export function impact(
	root: string,
	paths: string[],
	opts: Options
): { path: string; specs: string[] }[] {
	const { specs, template } = load(root, opts);
	return paths.map((path) => ({
		path,
		specs: specs
			.filter((s) => s.fm && !template.statuses[s.fm.status]?.tombstone)
			.filter((s) =>
				s.fm!.refs.some((ref) => path === ref || path.startsWith(`${ref.replace(/\/$/, '')}/`))
			)
			.map((s) => s.fm!.code)
			.sort()
	}));
}

/** Moves a spec along the template's lifecycle; the spec must pass the check in its new status, else nothing changes. */
export function setStatus(root: string, code: string, status: string, opts: Options): void {
	const project = load(root, opts);
	const spec = find(project, code);
	const { template } = project;
	const current = spec.fm.status;
	if (!template.statuses[status])
		throw new Error(`unknown status ${status} (${Object.keys(template.statuses).join(', ')})`);
	if (template.statuses[status]!.tombstone)
		throw new Error('use `just spec remove <code> --reason ...` to remove a spec');
	if (!template.statuses[current]?.next.includes(status))
		throw new Error(
			`${code}: ${current} → ${status} is not allowed (from ${current}: ${template.statuses[current]?.next.join(', ') || 'nothing'})`
		);
	const file = join(root, spec.file);
	writeFileSync(file, spec.text.replace(/^status: .*$/m, `status: ${status}`));
	const problems = load(root, opts).diagnostics.filter((d) => d.file === spec.file);
	if (problems.length) {
		writeFileSync(file, spec.text);
		throw new Error(
			`${code} cannot be ${status} yet:\n${problems.map((d) => `  ${d.file}:${d.line} ${d.rule} ${d.message}`).join('\n')}`
		);
	}
	writeIndex(root, opts);
}

/** Turns a spec into a tombstone: the code stays taken, the reason stays readable, tests and refs go. Returns the tests to delete. */
export function removeSpec(
	root: string,
	code: string,
	reason: string,
	replacedBy: string | undefined,
	opts: Options
): string[] {
	const project = load(root, opts);
	const spec = find(project, code);
	if (!reason.trim()) throw new Error('a removed spec needs a reason');
	if (project.template.statuses[spec.fm.status]?.tombstone)
		throw new Error(`${code} is already removed`);
	if (
		replacedBy &&
		!project.specs.some(
			(s) => s.rawCode === replacedBy && s.fm && !project.template.statuses[s.fm.status]?.tombstone
		)
	)
		throw new Error(`replaced_by ${replacedBy} is not a live spec`);
	const removed = Object.entries(project.template.statuses).find(([, s]) => s.tombstone)![0];
	const { fm } = spec;
	const text = `---
code: ${fm.code}
title: ${scalar(fm.title)}
type: ${fm.type}
status: ${removed}
summary: ${scalar(fm.summary)}
reason: ${scalar(reason)}
${replacedBy ? `replaced_by: ${replacedBy}\n` : ''}refs: []
related: []
tests: []
---
`;
	writeFileSync(join(root, spec.file), text);
	writeIndex(root, opts);
	return namedTests(spec);
}
