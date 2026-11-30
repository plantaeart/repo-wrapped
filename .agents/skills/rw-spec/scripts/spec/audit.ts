import { statSync } from 'node:fs';
import { join } from 'node:path';
import { namedTests, type Project } from './check.ts';
import { kindOfFile, walk } from './tests.ts';

export interface Finding {
	/** `warn`: something to fix or decide; `info`: coverage still to build (specs do not cover everything yet). */
	level: 'warn' | 'info';
	rule: string;
	/** A spec code, or a file path. */
	subject: string;
	message: string;
}

export interface Stats {
	specs: number;
	sourceFiles: number;
	sourceCovered: number;
	docs: number;
	docsCovered: number;
	testFiles: number;
	testFilesTagged: number;
}

export interface AuditResult {
	findings: Finding[];
	stats: Stats;
}

/** When a path last changed, in epoch ms (uncommitted changes count as now); undefined when git does not know it. */
export interface GitInfo {
	lastChange(path: string): number | undefined;
}

const under = (path: string, ref: string) =>
	path === ref || path.startsWith(`${ref.replace(/\/$/, '')}/`);

/**
 * The softer checks that `just spec check` cannot make a gate of: where the specs do not reach yet, and where they
 * may have fallen behind. Reads the project only; `git` (optional) adds the drift of refs changed after their spec.
 */
export function auditProject(project: Project, opts: { git?: GitInfo } = {}): AuditResult {
	const { root, template, specs, tests } = project;
	const { audit } = template;
	const findings: Finding[] = [];
	const add = (level: Finding['level'], rule: string, subject: string, message: string) =>
		findings.push({ level, rule, subject, message });

	const live = specs.filter((s) => s.fm && !template.statuses[s.fm.status]?.tombstone);
	const refs = live.flatMap((s) => s.fm!.refs);
	const covered = (path: string) => refs.some((ref) => under(path, ref));

	for (const spec of live) {
		const fm = spec.fm!;
		const ruleCount = spec.sections.find((s) => s.def?.id === 'rules')?.items.length ?? 0;
		if (ruleCount > audit.maxRules)
			add(
				'warn',
				'spec-large',
				fm.code,
				`${ruleCount} rules (more than ${audit.maxRules}): split it into capabilities`
			);

		const specTime = opts.git?.lastChange(spec.file);
		if (specTime !== undefined) {
			// A folder's last change is the last change of any file in it: it would flag the spec after every edit there.
			const files = fm.refs.filter((ref) => !statSync(join(root, ref)).isDirectory());
			const newer = files.filter((ref) => (opts.git!.lastChange(ref) ?? 0) > specTime);
			if (newer.length)
				add(
					'warn',
					'spec-drift',
					fm.code,
					`${newer.join(', ')} changed after this spec: is it still true?`
				);
		}

		if (!template.statuses[fm.status]?.testsExist) {
			const planned = namedTests(spec).filter((c) => !tests.defs.some((d) => d.code === c));
			if (planned.length)
				add(
					'info',
					'spec-planned',
					fm.code,
					`${fm.status}; tests still to write: ${planned.join(', ')}`
				);
		}
	}

	const sources: string[] = [];
	for (const dir of audit.sourceRoots) walk(root, dir, sources);
	const code = sources
		.filter((f) => audit.sourceExts.some((e) => f.endsWith(e)))
		.filter((f) => !audit.ignoreSuffixes.some((s) => f.endsWith(s)) && !kindOfFile(template, f))
		.sort();
	for (const file of code)
		if (!covered(file))
			add('info', 'code-unspecified', file, 'no spec lists it (or its folder) in refs');

	const docFiles: string[] = [];
	walk(root, audit.docsDir, docFiles);
	const docs = docFiles.filter((f) => f.endsWith('.md')).sort();
	for (const file of docs)
		if (!covered(file)) add('info', 'doc-unspecified', file, 'no spec lists it in refs');

	const testFiles = tests.files.filter((f) => f.tests > 0);
	for (const f of testFiles)
		if (!f.codes) add('info', 'test-untagged', f.file, `${f.tests} test(s), none carries a code`);

	findings.sort((a, b) => a.rule.localeCompare(b.rule) || a.subject.localeCompare(b.subject));
	return {
		findings,
		stats: {
			specs: specs.length,
			sourceFiles: code.length,
			sourceCovered: code.filter(covered).length,
			docs: docs.length,
			docsCovered: docs.filter(covered).length,
			testFiles: testFiles.length,
			testFilesTagged: testFiles.filter((f) => f.codes > 0).length
		}
	};
}

const FILE_RULES = new Set(['code-unspecified', 'doc-unspecified', 'test-untagged']);

/** The audit as text: coverage line, every warning, then what is still unspecified grouped by folder (`all`: file by file). */
export function renderAudit({ findings, stats }: AuditResult, all = false): string {
	const part = (n: number, of: number) =>
		`${n}/${of}${of ? ` (${Math.round((100 * n) / of)}%)` : ''}`;
	const out = [
		'spec audit',
		`  specs                        ${stats.specs}`,
		`  code files named in refs     ${part(stats.sourceCovered, stats.sourceFiles)}`,
		`  docs named in refs           ${part(stats.docsCovered, stats.docs)}`,
		`  test files with a test code  ${part(stats.testFilesTagged, stats.testFiles)}`
	];
	const warns = findings.filter((f) => f.level === 'warn');
	out.push('', warns.length ? 'warnings:' : 'no warnings');
	for (const f of warns) out.push(`  ${f.rule}  ${f.subject}  ${f.message}`);

	const infos = findings.filter((f) => f.level === 'info');
	if (infos.length)
		out.push('', `still to specify (${all ? 'every file' : 'by folder; --all lists files'}):`);
	for (const rule of new Set(infos.map((f) => f.rule))) {
		const of = infos.filter((f) => f.rule === rule);
		out.push(`  ${rule}: ${of.length}`);
		if (!FILE_RULES.has(rule) || all) {
			for (const f of of)
				out.push(`    ${f.subject}${FILE_RULES.has(rule) ? '' : `  ${f.message}`}`);
			continue;
		}
		const folders = new Map<string, number>();
		for (const f of of) {
			const folder = f.subject.split('/').slice(0, -1).slice(0, 3).join('/') || '.';
			folders.set(folder, (folders.get(folder) ?? 0) + 1);
		}
		for (const [folder, n] of [...folders].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])))
			out.push(`    ${folder}/  ${n}`);
	}
	return `${out.join('\n')}\n`;
}
