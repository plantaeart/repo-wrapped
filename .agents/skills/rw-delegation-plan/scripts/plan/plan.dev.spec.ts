import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkPlans } from './check.ts';
import { done, next, renderStatus, reopen, review, start } from './commands.ts';
import type { StepRow } from './stepRow.ts';
import { StepStatus } from './stepStatus.ts';
import { parseTable, replaceTable, TABLE_END, TABLE_START } from './table.ts';

const TODAY = '2026-12-01';
const row = (step: number, patch: Partial<StepRow> = {}): StepRow => ({
	step,
	name: `Step ${step}`,
	folder: `0${step}-x`,
	needs: step > 1 ? [step - 1] : [],
	status: StepStatus.TODO,
	specs: [],
	commit: null,
	updated: null,
	...patch
});
const doneRow = (step: number): StepRow => row(step, { status: StepStatus.DONE, commit: 'abc1234' });
const always = () => true;

function tree(files: Record<string, string>): string {
	const root = mkdtempSync(join(tmpdir(), 'rw-plan-'));
	for (const [path, text] of Object.entries(files)) {
		mkdirSync(dirname(join(root, path)), { recursive: true });
		writeFileSync(join(root, path), text);
	}
	return root;
}

describe('plan status', () => {
	it('T-RW-DEV-013 prints every step and round-trips through STATUS.md unchanged', () => {
		const rows = [doneRow(1), row(2, { specs: ['S-RW-API-001', 'S-RW-DEV-002'] }), row(3, { needs: [1, 2] })];
		const file = `# Plan status\n${TABLE_START}\nold\n${TABLE_END}\n\nnotes\n`;
		const written = replaceTable(file, rows);
		expect(parseTable(written)).toEqual(rows);
		expect(written.endsWith('\nnotes\n')).toBe(true);
		for (const r of rows) expect(renderStatus(rows)).toContain(r.name);
	});

	it('T-RW-DEV-014 starts a step only when it is todo and every step it needs is done', () => {
		const rows = [doneRow(1), row(2), row(3, { needs: [2] })];
		expect(start(rows, 2, TODAY)[1]).toMatchObject({ status: StepStatus.IN_PROGRESS, updated: TODAY });
		expect(() => start(rows, 3, TODAY)).toThrow(/needs step 2 done first/);
		expect(() => start(start(rows, 2, TODAY), 2, TODAY)).toThrow(/only a todo step can start/);
		expect(() => start(rows, 9, TODAY)).toThrow(/unknown step 9/);
	});

	it('T-RW-DEV-015 moves in-progress to review and back, and refuses any other move', () => {
		const rows = [row(1, { status: StepStatus.IN_PROGRESS })];
		const reviewed = review(rows, 1, TODAY);
		expect(reviewed[0]!.status).toBe(StepStatus.REVIEW);
		expect(reopen(reviewed, 1, TODAY)[0]!.status).toBe(StepStatus.IN_PROGRESS);
		expect(() => review([row(1)], 1, TODAY)).toThrow(/only a in-progress step/);
		expect(() => reopen(rows, 1, TODAY)).toThrow(/only a review step/);
	});

	it('T-RW-DEV-016 marks a reviewed step done only with a commit that exists', () => {
		const rows = [row(1, { status: StepStatus.REVIEW })];
		expect(done(rows, 1, 'abc1234', always, TODAY)[0]).toMatchObject({ status: StepStatus.DONE, commit: 'abc1234' });
		expect(() => done(rows, 1, undefined, always, TODAY)).toThrow(/needs --commit/);
		expect(() => done(rows, 1, 'deadbee', () => false, TODAY)).toThrow(/does not exist/);
		expect(() => done([row(1)], 1, 'abc1234', always, TODAY)).toThrow(/only a review step/);
	});

	it('T-RW-DEV-017 checks the table against the folders, the specs and the commits', () => {
		const spec = (status: string) => `---\ncode: S-RW-API-001\nstatus: ${status}\n---\n`;
		const ok = tree({ 'plans/01-x/plan.md': '', 'specs/api/S-RW-API-001.md': spec('implemented') });
		expect(checkPlans(ok, [row(1, { status: StepStatus.DONE, commit: 'abc1234', specs: ['S-RW-API-001'] })], always)).toEqual([]);

		const bare = tree({});
		const problems = checkPlans(
			bare,
			[row(1, { status: StepStatus.DONE, commit: null, specs: ['S-RW-API-001'] }), row(2, { status: StepStatus.IN_PROGRESS, needs: [1, 7] })],
			always
		);
		expect(problems.join('\n')).toMatch(/01-x\/plan\.md is missing/);
		expect(problems.join('\n')).toMatch(/done without a commit/);
		expect(problems.join('\n')).toMatch(/spec S-RW-API-001 found neither/);
		expect(problems.join('\n')).toMatch(/needs unknown step 7/);

		const draft = tree({ 'plans/01-x/plan.md': '', 'plans/01-x/specs/S-RW-API-001.md': spec('draft') });
		expect(checkPlans(draft, [row(1, { status: StepStatus.DONE, commit: 'abc1234', specs: ['S-RW-API-001'] })], always).join('\n')).toMatch(
			/still a draft in the plan/
		);
		expect(checkPlans(ok, [row(1, { status: StepStatus.DONE, commit: 'abc1234' }), row(2, { commit: 'abc1234' })], () => false).join('\n')).toMatch(
			/commit abc1234 does not exist[\s\S]*is todo but has a commit/
		);
	});

	it('T-RW-DEV-018 proposes the step in progress, else the first todo whose needs are done', () => {
		expect(next([doneRow(1), row(2), row(3)])!.step).toBe(2);
		expect(next([doneRow(1), row(2, { status: StepStatus.REVIEW }), row(3)])!.step).toBe(2);
		expect(next([row(1), row(2, { needs: [1] })])!.step).toBe(1);
		expect(next([doneRow(1), doneRow(2)])).toBeUndefined();
	});
});
