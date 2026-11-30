import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, posix } from 'node:path';
import { generatedFiles } from './index.ts';
import {
	fmKeyLine,
	fmValueLine,
	parseSpec,
	type Diagnostic,
	type Section,
	type Spec
} from './parse.ts';
import { scanTests, type TestScan } from './tests.ts';
import {
	INDEX_FILE,
	TESTS_FILE,
	SPECS_DIR,
	TEMPLATE_FILE,
	loadTemplate,
	testCodeFormat,
	typeCode,
	type Template
} from './template.ts';

const GENERATED = [INDEX_FILE, TESTS_FILE];

export interface Options {
	/** Every message key of the English messages (`errors:` of a spec must name existing ones). */
	errorKeys: ReadonlySet<string>;
	/** `required`: a missing INDEX.md is an error (the CLI); `if-present`: only a wrong one is. Default `if-present`. */
	index?: 'required' | 'if-present';
}

export interface Project {
	root: string;
	template: Template;
	specs: Spec[];
	tests: TestScan;
	diagnostics: Diagnostic[];
}

/** Every `.md` under specs/ except the index, relative to the repo root; other stray files are diagnostics. */
function specFiles(root: string, diagnostics: Diagnostic[]): string[] {
	const found: string[] = [];
	for (const rel of readdirSync(join(root, SPECS_DIR), { recursive: true, encoding: 'utf8' })) {
		const path = posix.join(SPECS_DIR, rel.split('\\').join('/'));
		if (
			statSync(join(root, path)).isDirectory() ||
			GENERATED.includes(path) ||
			path === TEMPLATE_FILE
		)
			continue;
		if (path.endsWith('.md')) found.push(path);
		else
			diagnostics.push({
				file: path,
				line: 1,
				rule: 'file-unexpected',
				message:
					'only spec .md files, the generated INDEX.md and TESTS.md, and the template belong in specs/'
			});
	}
	return found.sort();
}

export function loadProject(root: string, opts: Options): Project {
	const template = loadTemplate(root);
	const diagnostics: Diagnostic[] = [];
	const specs: Spec[] = [];
	for (const file of specFiles(root, diagnostics)) {
		const parsed = parseSpec(file, readFileSync(join(root, file), 'utf8'), template);
		specs.push(parsed.spec);
		diagnostics.push(...parsed.diagnostics);
	}
	const tests = scanTests(root, template);
	diagnostics.push(...tests.diagnostics);
	diagnostics.push(...checkSpecs({ root, template, specs, tests, errorKeys: opts.errorKeys }));
	diagnostics.sort(
		(a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.rule.localeCompare(b.rule)
	);
	return { root, template, specs, tests, diagnostics };
}

export function checkProject(root: string, opts: Options): Diagnostic[] {
	const project = loadProject(root, opts);
	if (project.diagnostics.length) return project.diagnostics;
	const files = generatedFiles(project);
	// A repo that never generated its index is fine unless the CLI asks for it; once one file exists they all must.
	const started = files.some((f) => existsSync(join(root, f.file)));
	if (!started && opts.index !== 'required') return [];
	const out: Diagnostic[] = [];
	for (const { file, text } of files) {
		const path = join(root, file);
		const message = !existsSync(path)
			? 'missing: run `just spec index`'
			: readFileSync(path, 'utf8') === text
				? ''
				: 'out of date: run `just spec index`';
		if (message) out.push({ file, line: 1, rule: 'stale-index', message });
	}
	return out;
}

interface Context {
	root: string;
	template: Template;
	specs: Spec[];
	tests: TestScan;
	errorKeys: ReadonlySet<string>;
}

/** All test codes a spec names: its frontmatter list and its Acceptance items. */
export function namedTests(spec: Spec): string[] {
	const acceptance = spec.sections.find((s) => s.def?.id === 'acceptance');
	return [
		...new Set([...(spec.fm?.tests ?? []), ...(acceptance?.items.flatMap((i) => i.tests) ?? [])])
	];
}

function checkSpecs(ctx: Context): Diagnostic[] {
	const { root, template, specs, tests } = ctx;
	const out: Diagnostic[] = [];
	const at = (spec: Spec, line: number, rule: string, message: string) =>
		out.push({ file: spec.file, line, rule, message });

	const specCode = typeCode(template);
	const testFormat = testCodeFormat(template);
	const byCode = new Map<string, Spec[]>();
	for (const s of specs)
		if (s.rawCode) byCode.set(s.rawCode, [...(byCode.get(s.rawCode) ?? []), s]);
	const isTombstone = (s: Spec | undefined) =>
		!!s?.fm && !!template.statuses[s.fm.status]?.tombstone;
	const named = new Set<string>();

	for (const spec of specs) {
		const code = spec.rawCode;
		if (!code) continue;
		const codeLine = fmKeyLine(spec.text, 'code');
		const parts = specCode.exec(code);
		if (!parts)
			at(
				spec,
				codeLine,
				'code-format',
				`${code} must look like ${template.specCode.prefix}-<TYPE>-${'0'.repeat(template.specCode.minDigits)} (types: ${Object.keys(template.types).join(', ')})`
			);
		if ((byCode.get(code)?.length ?? 0) > 1)
			at(spec, codeLine, 'duplicate-code', `${code} is used by more than one spec`);
		const [, dir = '', name = ''] = /^specs\/([^/]+)\/([^/]+)$/.exec(spec.file) ?? [];
		if (parts && dir !== template.types[parts[1]!]!.dir)
			at(
				spec,
				codeLine,
				'file-dir',
				`a ${parts[1]} spec lives in specs/${template.types[parts[1]!]!.dir}/`
			);
		if (!dir) at(spec, 1, 'file-dir', 'a spec lives in specs/<type dir>/');
		if (name !== `${code}.md`) at(spec, codeLine, 'file-name', `the file must be named ${code}.md`);

		const fm = spec.fm;
		if (!fm) continue;
		if (parts && parts[1] !== fm.type)
			at(
				spec,
				fmKeyLine(spec.text, 'type'),
				'type-mismatch',
				`type ${fm.type} does not match the code's ${parts[1]}`
			);
		if (!(fm.type in template.types))
			at(spec, fmKeyLine(spec.text, 'type'), 'frontmatter', `type: unknown type ${fm.type}`);
		const status = template.statuses[fm.status];
		if (!status) {
			at(
				spec,
				fmKeyLine(spec.text, 'status'),
				'frontmatter',
				`status: unknown status ${fm.status} (${Object.keys(template.statuses).join(', ')})`
			);
			continue;
		}

		if (status.tombstone) {
			checkTombstone(spec, byCode, isTombstone, at);
			continue;
		}
		const atValue = (rule: string, value: string, key: string, message: string) =>
			at(spec, fmValueLine(spec.text, value, key), rule, message);
		const acceptance = spec.sections.find((s) => s.def?.id === 'acceptance');
		const codes = namedTests(spec);
		for (const c of codes) named.add(c);

		checkSections(spec, template, at);
		for (const ref of fm.refs)
			if (!existsSync(join(root, ref)))
				atValue('ref-missing', ref, 'refs', `ref ${ref} does not exist`);
		for (const rel of fm.related) {
			const target = byCode.get(rel)?.[0];
			if (!target) atValue('related-missing', rel, 'related', `related spec ${rel} does not exist`);
			else if (rel === code)
				atValue('related-missing', rel, 'related', 'a spec cannot relate to itself');
			else if (isTombstone(target))
				atValue(
					'related-removed',
					rel,
					'related',
					`${rel} is removed${target.fm?.replaced_by ? `; see ${target.fm.replaced_by}` : ''}`
				);
		}
		for (const c of fm.tests)
			if (!testFormat.test(c))
				atValue('test-code-format', c, 'tests', `${c} is not a valid test code`);

		for (const key of spec.sections.find((s) => s.def?.id === 'errors')?.keys ?? [])
			if (!ctx.errorKeys.has(key.key))
				at(
					spec,
					key.line,
					'error-key',
					`${key.key} is not an error key found in backend/ or frontend/src`
				);

		if (!status.coverage) continue;
		const placeholder = spec.text.split('\n').findIndex((l) => l.includes('<fill:'));
		if (placeholder >= 0)
			at(spec, placeholder + 1, 'placeholder', `${fm.status} specs have no <fill: ...> left`);
		if (!fm.refs.length)
			at(
				spec,
				fmKeyLine(spec.text, 'refs'),
				'refs-empty',
				`${fm.status} specs name the docs or code they describe in refs`
			);
		checkCoverage(spec, acceptance, at);
		const inBody = new Set(acceptance?.items.flatMap((i) => i.tests) ?? []);
		if (inBody.size !== fm.tests.length || fm.tests.some((c) => !inBody.has(c)))
			at(
				spec,
				fmKeyLine(spec.text, 'tests'),
				'tests-mismatch',
				`tests: must list exactly the codes named in Acceptance (${[...inBody].join(', ') || 'none'})`
			);
		if (status.testsExist)
			for (const c of codes) {
				const defs = tests.defs.filter((d) => d.code === c);
				const line = fmValueLine(spec.text, c, 'tests');
				if (!defs.length) at(spec, line, 'test-missing', `${c} is not the title of any test`);
				else if (defs.every((d) => d.skipped))
					at(
						spec,
						line,
						'test-skipped',
						`${c} is skipped (${defs[0]!.file}:${defs[0]!.line}): it proves nothing`
					);
			}
	}

	const defsByCode = new Map<string, number>();
	for (const d of tests.defs) defsByCode.set(d.code, (defsByCode.get(d.code) ?? 0) + 1);
	for (const d of tests.defs) {
		if ((defsByCode.get(d.code) ?? 0) > 1)
			out.push({
				file: d.file,
				line: d.line,
				rule: 'test-duplicate',
				message: `${d.code} is defined more than once`
			});
		if (!named.has(d.code))
			out.push({
				file: d.file,
				line: d.line,
				rule: 'test-orphan',
				message: `${d.code} is named by no spec`
			});
	}
	return out;
}

type Report = (spec: Spec, line: number, rule: string, message: string) => void;

function checkTombstone(
	spec: Spec,
	byCode: Map<string, Spec[]>,
	isTombstone: (s: Spec | undefined) => boolean,
	at: Report
): void {
	const fm = spec.fm!;
	if (!fm.reason?.trim())
		at(spec, fmKeyLine(spec.text, 'status'), 'tombstone', 'a removed spec needs a `reason:`');
	for (const key of ['refs', 'related', 'tests'] as const)
		if (fm[key].length)
			at(spec, fmKeyLine(spec.text, key), 'tombstone', `a removed spec keeps no ${key}`);
	if (fm.replaced_by) {
		const target = byCode.get(fm.replaced_by)?.[0];
		if (!target || isTombstone(target))
			at(
				spec,
				fmKeyLine(spec.text, 'replaced_by'),
				'related-missing',
				`replaced_by ${fm.replaced_by} must be an existing, live spec`
			);
	}
}

/** Section presence, order and content, against the template. */
function checkSections(spec: Spec, template: Template, at: Report): void {
	let last = -1;
	const seen = new Set<string>();
	for (const section of spec.sections) {
		const index = template.sections.findIndex((d) => d === section.def);
		if (!section.def) {
			at(
				spec,
				section.line,
				'section-unknown',
				`## ${section.heading} is not a section (${template.sections.map((s) => s.heading).join(', ')})`
			);
			continue;
		}
		if (seen.has(section.def.id))
			at(spec, section.line, 'section-unknown', `## ${section.heading} appears twice`);
		seen.add(section.def.id);
		if (index < last)
			at(
				spec,
				section.line,
				'section-order',
				`## ${section.heading} is out of order (${template.sections.map((s) => s.heading).join(' → ')})`
			);
		last = Math.max(last, index);
		const empty =
			section.def.kind === 'items'
				? !section.items.length
				: section.def.kind === 'keys'
					? !section.keys.length
					: !section.lines.length;
		if (empty) at(spec, section.line, 'section-empty', `## ${section.heading} is empty`);
	}
	for (const def of template.sections)
		if (def.required && !seen.has(def.id))
			at(spec, 1, 'section-missing', `missing section ## ${def.heading}`);
}

/** Every rule and invariant is covered by an acceptance item; every acceptance item covers something and names a test. */
function checkCoverage(spec: Spec, acceptance: Section | undefined, at: Report): void {
	const claims = spec.sections
		.filter((s) => s.def?.id === 'rules' || s.def?.id === 'invariants')
		.flatMap((s) => s.items);
	const ids = new Set(claims.map((i) => i.id));
	const covered = new Set(acceptance?.items.flatMap((i) => i.covers) ?? []);
	for (const item of claims)
		if (!covered.has(item.id))
			at(spec, item.line, 'uncovered', `${item.id} is covered by no acceptance item`);
	for (const item of acceptance?.items ?? []) {
		const unknown = item.covers.filter((c) => !ids.has(c));
		if (!item.covers.length || unknown.length)
			at(
				spec,
				item.line,
				'uncovered',
				`${item.id} must cover existing rules or invariants${unknown.length ? ` (unknown: ${unknown.join(', ')})` : ''}`
			);
		if (!item.tests.length) at(spec, item.line, 'no-test', `${item.id} names no test code`);
	}
}
