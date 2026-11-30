import { STEP_STATUSES, type StepStatus } from './stepStatus.ts';
import type { StepRow } from './stepRow.ts';

export const PLANS_DIR = 'plans';
export const STATUS_FILE = `${PLANS_DIR}/STATUS.md`;
export const TABLE_START = '<!-- plan-table:start -->';
export const TABLE_END = '<!-- plan-table:end -->';
const EMPTY_CELL = '-';
const CELL_SEPARATOR = '|';
const LIST_SEPARATOR = ', ';
const HEADER = ['Step', 'Name', 'Folder', 'Needs', 'Status', 'Specs', 'Commit', 'Updated'];
const HEADER_LINES = 2; // the column names and the `---` rule

const orEmpty = (value: string | null): string => value ?? EMPTY_CELL;
const orNull = (cell: string): string | null => (cell === EMPTY_CELL ? null : cell);
const parseList = (cell: string): string[] => (cell === EMPTY_CELL ? [] : cell.split(',').map((c) => c.trim()));

/** The table between the markers of STATUS.md, as rows. */
export function parseTable(text: string): StepRow[] {
	const start = text.indexOf(TABLE_START);
	const end = text.indexOf(TABLE_END);
	if (start < 0 || end < start) throw new Error(`${STATUS_FILE}: markers ${TABLE_START} / ${TABLE_END} not found`);
	const lines = text
		.slice(start + TABLE_START.length, end)
		.split('\n')
		.map((l) => l.trim())
		.filter(Boolean)
		.slice(HEADER_LINES);
	return lines.map((line) => {
		const cells = line.split(CELL_SEPARATOR).slice(1, -1).map((c) => c.trim());
		if (cells.length !== HEADER.length) throw new Error(`${STATUS_FILE}: bad row "${line}"`);
		const [step, name, folder, needs, status, specs, commit, updated] = cells as [string, string, string, string, string, string, string, string];
		if (!STEP_STATUSES.includes(status as StepStatus))
			throw new Error(`${STATUS_FILE}: step ${step} has an unknown status "${status}"`);
		return {
			step: Number(step),
			name,
			folder: orNull(folder),
			needs: parseList(needs).map(Number),
			status: status as StepStatus,
			specs: parseList(specs),
			commit: orNull(commit),
			updated: orNull(updated)
		};
	});
}

/** The rows as a markdown table (the part between the markers). */
export function renderTable(rows: readonly StepRow[]): string {
	const line = (cells: string[]) => `${CELL_SEPARATOR} ${cells.join(` ${CELL_SEPARATOR} `)} ${CELL_SEPARATOR}`;
	return [
		line(HEADER),
		line(HEADER.map(() => '---')),
		...rows.map((r) =>
			line([
				String(r.step),
				r.name,
				orEmpty(r.folder),
				r.needs.length ? r.needs.join(LIST_SEPARATOR) : EMPTY_CELL,
				r.status,
				r.specs.length ? r.specs.join(LIST_SEPARATOR) : EMPTY_CELL,
				orEmpty(r.commit),
				orEmpty(r.updated)
			])
		)
	].join('\n');
}

/** STATUS.md with the table between the markers replaced. */
export function replaceTable(text: string, rows: readonly StepRow[]): string {
	const start = text.indexOf(TABLE_START) + TABLE_START.length;
	return `${text.slice(0, start)}\n${renderTable(rows)}\n${text.slice(text.indexOf(TABLE_END))}`;
}
