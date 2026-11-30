import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { StepRow } from './stepRow.ts';
import { StepStatus } from './stepStatus.ts';
import { PLANS_DIR } from './table.ts';

const SPEC_STATUS = /^status: (\S+)/m;
const PLAN_FILE = 'plan.md';
const SPECS_DIR = 'specs';
const DRAFTS_DIR = 'specs';

/** The spec file in the repo's specs/ tree (`S-RW-API-001` lives in specs/api/). */
const repoSpecPath = (code: string): string => `${SPECS_DIR}/${code.split('-')[2]!.toLowerCase()}/${code}.md`;

/** Problems of the plan tables against the files: [] when everything holds. */
export function checkPlans(root: string, rows: readonly StepRow[], commitExists: (sha: string) => boolean): string[] {
	const problems: string[] = [];
	const byStep = new Map(rows.map((r) => [r.step, r]));
	for (const row of rows) {
		const at = `step ${row.step}`;
		if (row.folder) {
			if (!existsSync(join(root, PLANS_DIR, row.folder, PLAN_FILE)))
				problems.push(`${at}: ${PLANS_DIR}/${row.folder}/${PLAN_FILE} is missing`);
		}
		for (const need of row.needs) if (!byStep.has(need)) problems.push(`${at}: needs unknown step ${need}`);
		if (row.status !== StepStatus.TODO) {
			const open = row.needs.filter((n) => byStep.get(n)?.status !== StepStatus.DONE);
			if (open.length) problems.push(`${at} is ${row.status} but needs step ${open.join(', ')} done`);
		}
		if (row.status === StepStatus.DONE) {
			if (!row.commit) problems.push(`${at} is done without a commit`);
			else if (!commitExists(row.commit)) problems.push(`${at}: commit ${row.commit} does not exist`);
		} else if (row.commit) problems.push(`${at} is ${row.status} but has a commit`);
		for (const code of row.specs) {
			const repo = join(root, repoSpecPath(code));
			const draft = row.folder ? join(root, PLANS_DIR, row.folder, DRAFTS_DIR, `${code}.md`) : '';
			const file = existsSync(repo) ? repo : existsSync(draft) ? draft : undefined;
			if (!file) problems.push(`${at}: spec ${code} found neither in ${SPECS_DIR}/ nor as a draft`);
			else if (row.status === StepStatus.DONE) {
				const status = SPEC_STATUS.exec(readFileSync(file, 'utf8'))?.[1];
				if (file !== repo || status !== 'implemented')
					problems.push(`${at} is done but spec ${code} is ${file === repo ? status : 'still a draft in the plan'}, not implemented`);
			}
		}
	}
	return problems;
}
