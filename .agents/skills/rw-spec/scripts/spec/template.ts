import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { z } from 'zod';

export const SPECS_DIR = 'specs';
export const TEMPLATE_FILE = `${SPECS_DIR}/spec-template.yaml`;
export const INDEX_FILE = `${SPECS_DIR}/INDEX.md`;
export const TESTS_FILE = `${SPECS_DIR}/TESTS.md`;

const Id = /^[A-Z][A-Z0-9]*$/;

const TemplateSchema = z
	.strictObject({
		version: z.literal(1),
		specCode: z.strictObject({ prefix: z.string().min(1), minDigits: z.number().int().min(1) }),
		types: z.record(
			z.string().regex(Id),
			z.strictObject({ dir: z.string().regex(/^[a-z0-9-]+$/), description: z.string().min(1) })
		),
		statuses: z.record(
			z.string().regex(/^[a-z]+$/),
			z.strictObject({
				next: z.array(z.string()),
				coverage: z.boolean().optional(),
				testsExist: z.boolean().optional(),
				tombstone: z.boolean().optional()
			})
		),
		testCode: z.strictObject({
			prefix: z.string().min(1),
			minDigits: z.number().int().min(1),
			kinds: z.record(
				z.string().regex(Id),
				z.strictObject({
					description: z.string().min(1),
					roots: z.array(z.string()).min(1),
					suffix: z.union([z.string().min(1), z.array(z.string().min(1)).min(1)]),
					excludeSuffix: z.string().optional()
				})
			)
		}),
		frontmatter: z.strictObject({
			titleMax: z.number().int().min(1),
			summaryMax: z.number().int().min(1)
		}),
		sections: z
			.array(
				z.strictObject({
					id: z.string().min(1),
					heading: z.string().min(1),
					required: z.boolean(),
					kind: z.enum(['text', 'items', 'keys', 'list']),
					prefix: z
						.string()
						.regex(/^[A-Z]$/)
						.optional()
				})
			)
			.min(1),
		audit: z.strictObject({
			maxRules: z.number().int().min(1),
			sourceRoots: z.array(z.string()).min(1),
			sourceExts: z.array(z.string()).min(1),
			ignoreSuffixes: z.array(z.string()),
			docsDir: z.string().min(1)
		})
	})
	.superRefine((t, ctx) => {
		const fail = (message: string) => ctx.addIssue({ code: 'custom', message });
		for (const [name, status] of Object.entries(t.statuses))
			for (const next of status.next)
				if (!(next in t.statuses)) fail(`status ${name}: next names unknown status ${next}`);
		const tombstones = Object.values(t.statuses).filter((s) => s.tombstone);
		if (tombstones.length !== 1) fail('exactly one status must be a tombstone');
		const dirs = Object.values(t.types).map((x) => x.dir);
		if (new Set(dirs).size !== dirs.length) fail('types: two types share a dir');
		const ids = t.sections.map((s) => s.id);
		if (new Set(ids).size !== ids.length) fail('sections: duplicate id');
		const headings = t.sections.map((s) => s.heading);
		if (new Set(headings).size !== headings.length) fail('sections: duplicate heading');
		for (const id of ['rules', 'acceptance'])
			if (!ids.includes(id)) fail(`sections: the checker needs a section with id ${id}`);
		const prefixes = t.sections.filter((s) => s.kind === 'items').map((s) => s.prefix);
		if (prefixes.some((p) => !p)) fail('sections: an items section needs a prefix');
		if (new Set(prefixes).size !== prefixes.length)
			fail('sections: two items sections share a prefix');
	});

export type Template = z.infer<typeof TemplateSchema>;
export type SectionDef = Template['sections'][number];

/** Reads and validates `specs/spec-template.yaml`; throws one error naming every problem. */
export function loadTemplate(root: string): Template {
	const file = join(root, TEMPLATE_FILE);
	const result = TemplateSchema.safeParse(parse(readFileSync(file, 'utf8')));
	if (result.success) return result.data;
	const problems = result.error.issues.map((i) => `${i.path.join('.') || '(root)'}: ${i.message}`);
	throw new Error(`${TEMPLATE_FILE} is invalid:\n  ${problems.join('\n  ')}`);
}

export const typeCode = (t: Template): RegExp =>
	new RegExp(
		`^${t.specCode.prefix}-(${Object.keys(t.types).join('|')})-(\\d{${t.specCode.minDigits},})$`
	);

export const testCodeFormat = (t: Template): RegExp =>
	new RegExp(
		`^${t.testCode.prefix}-(${Object.keys(t.testCode.kinds).join('|')})-(\\d{${t.testCode.minDigits},})$`
	);

/** Any test-code-looking token, valid or not: the format check reports the invalid ones. */
export const testToken = (t: Template): RegExp =>
	new RegExp(`\\b${t.testCode.prefix}-[A-Z0-9]+-\\d+\\b`, 'g');
