// Plan status tooling: `just plan <command>`. The table is plans/STATUS.md; rules: S-RW-DEV-006.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { checkPlans } from './plan/check.ts';
import { done, next, renderStatus, reopen, review, start } from './plan/commands.ts';
import { parseTable, replaceTable, STATUS_FILE } from './plan/table.ts';

const root = join(import.meta.dirname, '../../../..');
const USAGE = `usage: just plan <command>
  status                  the table of every step (default)
  next                    the step to work on, with its folder
  start <step>            todo -> in-progress (every step it needs must be done)
  review <step>           in-progress -> review (handed over to the owner)
  reopen <step>           review -> in-progress (the owner asked for changes)
  done <step> --commit <sha>   review -> done, once the owner committed the step
  check                   the table against the folders, the specs and git`;

const commitExists = (sha: string): boolean => {
	try {
		execFileSync('git', ['cat-file', '-e', `${sha}^{commit}`], { cwd: root, stdio: 'ignore' });
		return true;
	} catch {
		return false;
	}
};

function main(): number {
	const { positionals, values } = parseArgs({ allowPositionals: true, options: { commit: { type: 'string' } } });
	const [command = 'status', arg] = positionals;
	const text = readFileSync(join(root, STATUS_FILE), 'utf8');
	const rows = parseTable(text);
	const today = new Date().toISOString().slice(0, 10);
	const step = Number(arg);
	const save = (updated: typeof rows) => {
		writeFileSync(join(root, STATUS_FILE), replaceTable(text, updated));
		console.log(renderStatus(updated));
	};
	switch (command) {
		case 'status':
			console.log(renderStatus(rows));
			return 0;
		case 'next': {
			const row = next(rows);
			console.log(row ? `step ${row.step} (${row.status}): ${row.name}, plans/${row.folder}/plan.md` : 'every step is done');
			return 0;
		}
		case 'start':
			save(start(rows, step, today));
			return 0;
		case 'review':
			save(review(rows, step, today));
			return 0;
		case 'reopen':
			save(reopen(rows, step, today));
			return 0;
		case 'done':
			save(done(rows, step, values.commit, commitExists, today));
			return 0;
		case 'check': {
			const problems = checkPlans(root, rows, commitExists);
			for (const p of problems) console.log(p);
			console.log(problems.length ? `plan check: ${problems.length} problem${problems.length === 1 ? '' : 's'}` : 'plan check: ok');
			return problems.length ? 1 : 0;
		}
		default:
			console.error(USAGE);
			return 2;
	}
}

try {
	process.exitCode = main();
} catch (error) {
	console.error(error instanceof Error ? error.message : error);
	process.exitCode = 1;
}
