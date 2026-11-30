import type { StepRow } from './stepRow.ts';
import { StepStatus } from './stepStatus.ts';
import { renderTable } from './table.ts';

const find = (rows: readonly StepRow[], step: number): StepRow => {
	const row = rows.find((r) => r.step === step);
	if (!row) throw new Error(`unknown step ${step}`);
	return row;
};

const update = (rows: readonly StepRow[], step: number, patch: Partial<StepRow>): StepRow[] =>
	rows.map((r) => (r.step === step ? { ...r, ...patch } : r));

const expect = (row: StepRow, status: StepStatus, verb: string): void => {
	if (row.status !== status) throw new Error(`step ${row.step} is ${row.status}: only a ${status} step can ${verb}`);
};

/** todo -> in-progress, when every step it needs is done. */
export function start(rows: readonly StepRow[], step: number, today: string): StepRow[] {
	const row = find(rows, step);
	expect(row, StepStatus.TODO, 'start');
	const open = row.needs.filter((n) => find(rows, n).status !== StepStatus.DONE);
	if (open.length) throw new Error(`step ${step} needs step ${open.join(', ')} done first`);
	return update(rows, step, { status: StepStatus.IN_PROGRESS, updated: today });
}

/** in-progress -> review: the work is handed over to the owner. */
export function review(rows: readonly StepRow[], step: number, today: string): StepRow[] {
	expect(find(rows, step), StepStatus.IN_PROGRESS, 'go to review');
	return update(rows, step, { status: StepStatus.REVIEW, updated: today });
}

/** review -> in-progress: the owner asked for changes. */
export function reopen(rows: readonly StepRow[], step: number, today: string): StepRow[] {
	expect(find(rows, step), StepStatus.REVIEW, 'be reopened');
	return update(rows, step, { status: StepStatus.IN_PROGRESS, updated: today });
}

/** review -> done, once the owner committed the step: the commit must exist. */
export function done(
	rows: readonly StepRow[],
	step: number,
	commit: string | undefined,
	commitExists: (sha: string) => boolean,
	today: string
): StepRow[] {
	expect(find(rows, step), StepStatus.REVIEW, 'be marked done');
	if (!commit) throw new Error(`step ${step}: done needs --commit <sha>`);
	if (!commitExists(commit)) throw new Error(`step ${step}: commit ${commit} does not exist`);
	return update(rows, step, { status: StepStatus.DONE, commit, updated: today });
}

/** The step to work on: the one in progress or in review, else the first todo whose needs are done. */
export function next(rows: readonly StepRow[]): StepRow | undefined {
	const active = rows.find((r) => r.status === StepStatus.IN_PROGRESS || r.status === StepStatus.REVIEW);
	if (active) return active;
	return rows.find(
		(r) => r.status === StepStatus.TODO && r.needs.every((n) => find(rows, n).status === StepStatus.DONE)
	);
}

export const renderStatus = (rows: readonly StepRow[]): string => renderTable(rows);
