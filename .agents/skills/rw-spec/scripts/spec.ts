// Spec-driven development tooling: `just spec <command>` (node type stripping). Rules: specs/spec-template.yaml.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { auditProject, renderAudit } from './spec/audit.ts';
import { checkProject, loadProject, type Options } from './spec/check.ts';
import {
	checkIndex,
	impact,
	newSpec,
	nextTestCode,
	removeSpec,
	setStatus,
	showSpec,
	writeIndex
} from './spec/commands.ts';
import { gitInfo } from './spec/git.ts';
import { walk } from './spec/tests.ts';

const root = join(import.meta.dirname, '../../../..');

const USAGE = `usage: just spec <command>
  check                              validate every spec, test code and the generated files (exit 1 on any error)
  index [--check]                    regenerate specs/INDEX.md and specs/TESTS.md; --check: exit 1 unless both are exactly what the specs generate
  audit [--all] [--strict]           coverage and drift: what no spec covers yet, specs that may be stale, specs that are too big
  new <TYPE> "<title>"               scaffold the next spec (a draft) of a type
  next-test <GO|WEB|DEV>           print the next free test code of a kind
  show <code>                        a spec in full, plus a line per related spec
  impact [path...]                   specs whose refs cover the paths (default: files changed in git)
  status <code> <status>             move a spec along the lifecycle (checked)
  remove <code> --reason "..." [--replaced-by <code>]   turn a spec into a tombstone`;

/** Every dotted error key (`repo.url.unsupported`) written as a string literal in the Go and TypeScript sources. */
function errorKeys(): Set<string> {
	const keys = new Set<string>();
	const files: string[] = [];
	for (const dir of ['backend', 'frontend/src']) walk(root, dir, files);
	for (const file of files.filter((f) => /\.(go|tsx?)$/.test(f)))
		for (const m of readFileSync(join(root, file), 'utf8').matchAll(/["'`]([a-z][A-Za-z0-9]*(?:\.[a-z][A-Za-z0-9]*)+)["'`]/g))
			keys.add(m[1]!);
	return keys;
}

function changedPaths(): string[] {
	const git = (...args: string[]) =>
		execFileSync('git', args, { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean);
	return [
		...new Set([
			...git('diff', '--name-only', 'HEAD'),
			...git('ls-files', '--others', '--exclude-standard')
		])
	].sort();
}

async function main(): Promise<number> {
	const { positionals, values } = parseArgs({
		allowPositionals: true,
		options: {
			reason: { type: 'string' },
			'replaced-by': { type: 'string' },
			check: { type: 'boolean', default: false },
			strict: { type: 'boolean', default: false },
			all: { type: 'boolean', default: false }
		}
	});
	const [command, ...args] = positionals;
	const need = (n: number) => {
		if (args.length < n) throw new Error(USAGE);
	};
	const opts: Options = { errorKeys: errorKeys(), index: 'required' };

	switch (command) {
		case 'check': {
			const diagnostics = checkProject(root, opts);
			for (const d of diagnostics) console.log(`${d.file}:${d.line}  ${d.rule}  ${d.message}`);
			if (diagnostics.length) {
				console.log(
					`spec check: ${diagnostics.length} problem${diagnostics.length === 1 ? '' : 's'}`
				);
				return 1;
			}
			const project = loadProject(root, opts);
			console.log(
				`spec check: ok (${project.specs.length} specs, ${new Set(project.tests.defs.map((d) => d.code)).size} test codes)`
			);
			return 0;
		}
		case 'index': {
			if (values.check) {
				const result = checkIndex(root, opts);
				console.log(result.message);
				return result.ok ? 0 : 1;
			}
			writeIndex(root, { ...opts, index: 'if-present' });
			console.log('wrote specs/INDEX.md and specs/TESTS.md');
			return 0;
		}
		case 'audit': {
			const result = auditProject(loadProject(root, opts), { git: gitInfo(root) });
			console.log(renderAudit(result, values.all));
			return values.strict && result.findings.some((f) => f.level === 'warn') ? 1 : 0;
		}
		case 'new':
			need(2);
			console.log(newSpec(root, args[0]!, args[1]!, opts));
			return 0;
		case 'next-test':
			need(1);
			console.log(nextTestCode(root, args[0]!, opts));
			return 0;
		case 'show':
			need(1);
			console.log(showSpec(root, args[0]!, opts));
			return 0;
		case 'impact': {
			const hits = impact(root, args.length ? args : changedPaths(), opts).filter(
				(h) => h.specs.length
			);
			for (const h of hits) console.log(`${h.path}  ->  ${h.specs.join(' ')}`);
			if (!hits.length) console.log('no spec refers to these paths');
			return 0;
		}
		case 'status':
			need(2);
			setStatus(root, args[0]!, args[1]!, opts);
			console.log(`${args[0]} is now ${args[1]}`);
			return 0;
		case 'remove': {
			need(1);
			const tests = removeSpec(root, args[0]!, values.reason ?? '', values['replaced-by'], opts);
			console.log(
				`${args[0]} removed.${tests.length ? ` Delete its tests: ${tests.join(', ')}` : ''}`
			);
			return 0;
		}
		default:
			console.log(USAGE);
			return command ? 2 : 0;
	}
}

try {
	process.exitCode = await main();
} catch (e) {
	console.error(e instanceof Error ? e.message : e);
	process.exitCode = 1;
}
