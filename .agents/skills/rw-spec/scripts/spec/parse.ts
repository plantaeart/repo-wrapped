import { parse } from 'yaml';
import { z } from 'zod';
import { testToken, type SectionDef, type Template } from './template.ts';

export interface Diagnostic {
	file: string;
	line: number;
	rule: string;
	message: string;
}

export interface Frontmatter {
	code: string;
	title: string;
	type: string;
	status: string;
	summary: string;
	refs: string[];
	related: string[];
	tests: string[];
	reason?: string;
	replaced_by?: string;
}

export interface Item {
	id: string;
	line: number;
	text: string;
	/** Acceptance only: the rule and invariant ids in `(R1, I1)`. */
	covers: string[];
	/** Test codes named in the item. */
	tests: string[];
}

export interface Section {
	def: SectionDef | undefined;
	heading: string;
	line: number;
	/** Non-blank body lines with their file line numbers. */
	lines: { line: number; text: string }[];
	items: Item[];
	/** `keys` sections: the first backticked token of each list item. */
	keys: { key: string; line: number }[];
}

export interface Spec {
	file: string;
	text: string;
	/** Undefined when the frontmatter is unreadable or invalid (diagnostics say why). */
	fm: Frontmatter | undefined;
	/** The `code:` as written, even when the frontmatter is otherwise invalid. */
	rawCode: string | undefined;
	sections: Section[];
}

const frontmatterSchema = (t: Template) =>
	z.strictObject({
		code: z.string(),
		title: z.string().min(1).max(t.frontmatter.titleMax),
		type: z.string(),
		status: z.string(),
		summary: z
			.string()
			.min(1)
			.max(t.frontmatter.summaryMax)
			.refine((s) => !s.includes('\n'), 'summary must be one line'),
		refs: z.array(z.string()),
		related: z.array(z.string()),
		tests: z.array(z.string()),
		reason: z.string().optional(),
		replaced_by: z.string().optional()
	});

/** 1-based line of the first line matching `pattern` at or after `from` (default: the file's top); 1 when absent. */
export function lineOf(text: string, pattern: RegExp, from = 1): number {
	const lines = text.split('\n');
	for (let i = from - 1; i < lines.length; i++) if (pattern.test(lines[i]!)) return i + 1;
	return 1;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const fmKeyLine = (text: string, key: string) => lineOf(text, new RegExp(`^${key}:`));
export const fmValueLine = (text: string, value: string, key: string) =>
	lineOf(text, new RegExp(`^\\s*-\\s+${escapeRe(value)}\\s*$`), fmKeyLine(text, key));

/** Parses a spec file. Never throws: every problem becomes a diagnostic. */
export function parseSpec(
	file: string,
	text: string,
	template: Template
): { spec: Spec; diagnostics: Diagnostic[] } {
	const diagnostics: Diagnostic[] = [];
	const add = (line: number, rule: string, message: string) =>
		diagnostics.push({ file, line, rule, message });
	const spec: Spec = { file, text, fm: undefined, rawCode: undefined, sections: [] };

	const lines = text.split('\n');
	const close = lines[0] === '---' ? lines.indexOf('---', 1) : -1;
	if (close < 0) {
		add(1, 'frontmatter', 'the file must start with a `---` YAML frontmatter block');
		return { spec, diagnostics };
	}

	let raw: unknown;
	try {
		raw = parse(lines.slice(1, close).join('\n'));
	} catch (e) {
		add(1, 'frontmatter', `unreadable YAML: ${e instanceof Error ? e.message.split('\n')[0] : e}`);
		return { spec, diagnostics };
	}
	if (raw && typeof raw === 'object' && 'code' in raw && typeof raw.code === 'string')
		spec.rawCode = raw.code;
	const result = frontmatterSchema(template).safeParse(raw);
	if (result.success) spec.fm = result.data;
	else
		for (const issue of result.error.issues) {
			const key = String(issue.path[0] ?? '');
			const message =
				issue.code === 'unrecognized_keys' ? `unknown key ${issue.keys.join(', ')}` : issue.message;
			add(key ? fmKeyLine(text, key) : 1, 'frontmatter', `${key || 'frontmatter'}: ${message}`);
		}

	spec.sections = parseSections(lines, close + 1, template, add);
	return { spec, diagnostics };
}

function parseSections(
	lines: string[],
	from: number,
	template: Template,
	add: (line: number, rule: string, message: string) => void
): Section[] {
	const sections: Section[] = [];
	const tokens = testToken(template);
	let fence = false;
	let current: Section | undefined;
	let item: Item | undefined;
	const seenIds = new Set<string>();

	for (let i = from; i < lines.length; i++) {
		const text = lines[i]!;
		const line = i + 1;
		if (/^\s*(```|~~~)/.test(text)) fence = !fence;
		const heading = !fence && /^## (.+?)\s*$/.exec(text);
		if (heading) {
			const def = template.sections.find((s) => s.heading === heading[1]);
			current = { def, heading: heading[1]!, line, lines: [], items: [], keys: [] };
			sections.push(current);
			item = undefined;
			continue;
		}
		if (!current || !text.trim()) continue;
		current.lines.push({ line, text });

		const top = !fence && /^- (.*)$/.exec(text);
		const kind = current.def?.kind;
		if (kind === 'items' && top) {
			const prefix = current.def!.prefix!;
			const m = /^([A-Z]\d+)(?: (.*))?$/.exec(top[1]!);
			if (!m || !m[1]!.startsWith(prefix)) {
				add(
					line,
					'item-format',
					`${current.heading}: list items start with an id ${prefix}1, ${prefix}2, ...`
				);
				item = undefined;
				continue;
			}
			if (seenIds.has(m[1]!)) add(line, 'item-duplicate', `${m[1]} appears twice`);
			seenIds.add(m[1]!);
			item = { id: m[1]!, line, text: m[2] ?? '', covers: [], tests: [] };
			current.items.push(item);
		} else if (kind === 'keys' && top) {
			const key = /^`([^`]+)`/.exec(top[1]!);
			if (key) current.keys.push({ key: key[1]!, line });
			else add(line, 'item-format', `${current.heading}: each item starts with a \`key\``);
		} else if (item && /^\s+\S/.test(text)) {
			item.text += ` ${text.trim()}`;
		}
	}

	for (const section of sections) {
		for (const item of section.items) {
			item.tests = [...item.text.matchAll(tokens)].map((m) => m[0]);
			if (section.def?.id !== 'acceptance') continue;
			const m = /^\(([^)]*)\)/.exec(item.text);
			item.covers = m ? m[1]!.split(/[\s,]+/).filter(Boolean) : [];
			if (!m || item.covers.some((c) => !/^[A-Z]\d+$/.test(c)))
				add(
					item.line,
					'item-format',
					`${item.id}: write the rules it covers first, like \`${item.id} (R1, I1) Given ...\``
				);
		}
	}
	return sections;
}
