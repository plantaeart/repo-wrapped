import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadProject } from './check.ts';
import { impact, newSpec, nextTestCode, removeSpec, setStatus, showSpec } from './commands.ts';
import {
	OPTS,
	REAL_TEMPLATE,
	SECTIONS,
	DEV_TEST,
	clean,
	project,
	removedText,
	rules,
	specText
} from './fixtures.ts';
import { renderIndex, renderTests } from './index.ts';
import { loadTemplate } from './template.ts';

const KEYS = OPTS.errorKeys;

describe('the spec template', () => {
	it('loads the repository template', () => {
		const t = loadTemplate(join(REAL_TEMPLATE, '../..'));
		expect(Object.keys(t.types)).toContain('API');
		expect(t.sections.map((s) => s.id)).toEqual([
			'intent',
			'rules',
			'invariants',
			'acceptance',
			'decisions',
			'errors',
			'outOfScope'
		]);
	});

	it('refuses a template whose status points to an unknown status', () => {
		const root = project();
		const text = readFileSync(join(root, 'specs/spec-template.yaml'), 'utf8').replace(
			'draft: { next: [approved, removed] }',
			'draft: { next: [approved, vanished] }'
		);
		writeFileSync(join(root, 'specs/spec-template.yaml'), text);
		expect(() => loadTemplate(root)).toThrow(/vanished/);
	});
});

describe('checking specs', () => {
	it('accepts a complete spec with its test', () => {
		expect(rules(clean())).toEqual([]);
	});

	it('rejects a malformed code, a type that disagrees with it, and a file in the wrong place', () => {
		const bad = project({
			'specs/api/S-RW-API-1.md': specText({ code: 'S-RW-API-1' }),
			'specs/api/S-RW-API-002.md': specText({ code: 'S-RW-WEB-002' }),
			'specs/web/S-RW-API-003.md': specText({ code: 'S-RW-API-003' }),
			'specs/api/S-RW-API-004.md': specText({ code: 'S-RW-API-005' })
		});
		const found = rules(bad);
		expect(found).toContain('code-format');
		expect(found).toContain('type-mismatch');
		expect(found).toContain('file-dir');
		expect(found).toContain('file-name');
	});

	it('rejects a code used by two specs', () => {
		const root = clean({ 'specs/api/copy.md': specText() });
		expect(rules(root)).toContain('duplicate-code');
	});

	it('requires the sections, in the template order, and none unknown', () => {
		const noRules = SECTIONS.replace(/## Rules[\s\S]*## Acceptance/, '## Acceptance');
		const swapped = SECTIONS.replace('## Rules', '## Acceptance X').replace(
			'## Acceptance\n',
			'## Rules\n'
		);
		const unknown = `${SECTIONS}\n## Notes\n\nx\n`;
		const outOfOrder = `## Intent\n\nx\n\n## Acceptance\n\n- A1 (R1) g. [T-RW-DEV-001]\n\n## Rules\n\n- R1 r.\n`;
		const found = (body: string) =>
			rules(clean({ 'specs/api/S-RW-API-001.md': specText({}, body) }));
		expect(found(noRules)).toContain('section-missing');
		expect(found(unknown)).toContain('section-unknown');
		expect(found(outOfOrder)).toContain('section-order');
		expect(found(swapped)).toContain('section-unknown');
	});

	it('requires every rule and invariant covered by an acceptance item, and every item to name a test', () => {
		const body = `## Intent

x

## Rules

- R1 a.
- R2 b.

## Invariants

- I1 never c.

## Acceptance

- A1 (R1) Given, When, Then. [T-RW-DEV-001]
- A2 (R9) Given, When, Then. [T-RW-DEV-002]
- A3 (R1) Given, When, Then.
`;
		const approved = specText(
			{ status: 'approved', tests: ['T-RW-DEV-001', 'T-RW-DEV-002'] },
			body
		);
		const found = rules(clean({ 'specs/api/S-RW-API-001.md': approved }));
		expect(found.filter((r) => r === 'uncovered')).toHaveLength(3); // R2, I1, and A2 covering unknown R9
		expect(found).toContain('no-test');
		const draft = specText({ status: 'draft', tests: [] }, body);
		expect(rules(clean({ 'specs/api/S-RW-API-001.md': draft }))).toEqual([]);
	});

	it('requires the frontmatter tests to be exactly the codes named in Acceptance', () => {
		const extra = clean({
			'specs/api/S-RW-API-001.md': specText({ tests: ['T-RW-DEV-001', 'T-RW-DEV-009'] })
		});
		expect(rules(extra)).toContain('tests-mismatch');
		const missing = clean({ 'specs/api/S-RW-API-001.md': specText({ tests: [] }) });
		expect(rules(missing)).toContain('tests-mismatch');
	});

	it('requires refs and related to resolve, and not to name a removed spec', () => {
		const root = clean({
			'specs/api/S-RW-API-001.md': specText({
				refs: ['docs/a.md', 'docs/missing.md'],
				related: ['S-RW-API-404', 'S-RW-API-002']
			}),
			'specs/api/S-RW-API-002.md': removedText('S-RW-API-002')
		});
		const found = rules(root);
		expect(found).toContain('ref-missing');
		expect(found).toContain('related-missing');
		expect(found).toContain('related-removed');
	});

	it('rejects an unfilled placeholder once the spec is approved, not in a draft', () => {
		const body = SECTIONS.replace('A repo URL resolves to a provider.', '<fill: what and why>');
		const approved = specText({ status: 'approved' }, body);
		expect(rules(clean({ 'specs/api/S-RW-API-001.md': approved }))).toContain('placeholder');
		const draft = specText({ status: 'draft', tests: [] }, body);
		expect(rules(clean({ 'specs/api/S-RW-API-001.md': draft }))).not.toContain('placeholder');
	});

	it('checks the error keys against the English messages', () => {
		const body = `${SECTIONS}\n## Errors\n\n- \`repo.url.unsupported\` too many.\n- \`server.crepos.nope\` unknown.\n`;
		const root = clean({ 'specs/api/S-RW-API-001.md': specText({}, body) });
		expect(rules(root)).toEqual(['error-key']);
	});
});

describe('tombstones', () => {
	it('accepts a removed spec with a reason and nothing else', () => {
		expect(rules(clean({ 'specs/api/S-RW-API-002.md': removedText('S-RW-API-002') }))).toEqual(
			[]
		);
	});

	it('rejects a removed spec without a reason, or that keeps tests', () => {
		const noReason = removedText('S-RW-API-002').replace(/reason: .*\n/, '');
		expect(rules(clean({ 'specs/api/S-RW-API-002.md': noReason }))).toContain('tombstone');
		const keeps = removedText('S-RW-API-002').replace('tests: []', 'tests:\n  - T-RW-DEV-001');
		expect(rules(clean({ 'specs/api/S-RW-API-002.md': keeps }))).toContain('tombstone');
	});
});

describe('test codes', () => {
	it('fails an implemented spec whose test does not exist, but lets an approved one plan it', () => {
		const noTest = clean({ '.agents/skills/a.dev.spec.ts': '' });
		expect(rules(noTest)).toContain('test-missing');
		const approved = clean({
			'.agents/skills/a.dev.spec.ts': '',
			'specs/api/S-RW-API-001.md': specText({ status: 'approved' })
		});
		expect(rules(approved)).toEqual([]);
	});

	it('fails a code defined twice, in the wrong kind of file, or by no spec', () => {
		const twice = clean({ '.agents/skills/b.dev.spec.ts': DEV_TEST });
		expect(rules(twice)).toContain('test-duplicate');
		const wrongKind = clean({ 'frontend/src/c.test.ts': `it('T-RW-DEV-007 x', () => {});` });
		expect(rules(wrongKind)).toContain('test-kind');
		const tsx = clean({ 'frontend/src/c.test.tsx': `it('T-RW-DEV-007 x', () => {});` });
		expect(rules(tsx)).toContain('test-kind'); // a .test.tsx file is a WEB test file
		const orphan = clean({ '.agents/skills/d.dev.spec.ts': `it('T-RW-DEV-008 x', () => {});` });
		expect(rules(orphan)).toContain('test-orphan');
	});

	it('counts a code only when it starts a string (a comment or prose mentioning it is not a test)', () => {
		const root = clean({
			'.agents/skills/a.dev.spec.ts': `// see T-RW-DEV-050\nit('T-RW-DEV-001 loads none', () => {}); const s = 'covers T-RW-DEV-051';`
		});
		expect(rules(root)).toEqual([]);
	});
});

describe('the index', () => {
	it('INDEX.md has one short row per spec; TESTS.md maps each test code to its file and spec', () => {
		const root = clean();
		const project = loadProject(root, { errorKeys: KEYS });
		const index = renderIndex(project);
		expect(index).toMatch(
			/\| `S-RW-API-001` \| A repo URL resolves to a provider \| implemented \| One line\. \|/
		);
		expect(index).not.toContain('T-RW-DEV-001');
		expect(index).not.toContain('docs/a.md');
		expect(index).toContain('TESTS.md');
		const map = renderTests(project);
		expect(map).toMatch(/T-RW-DEV-001.*\.agents\/skills\/a\.dev\.spec\.ts.*S-RW-API-001/);
		expect(renderTests(loadProject(root, { errorKeys: KEYS }))).toBe(map);
	});

	it('grows with the specs, not with the tests: a hundred more tests leave INDEX.md the same size', () => {
		const many = Array.from({ length: 100 }, (_, i) => `it('T-RW-DEV-${200 + i} x', () => {});`);
		const small = renderIndex(loadProject(clean(), { errorKeys: KEYS }));
		const big = renderIndex(
			loadProject(clean({ '.agents/skills/b.dev.spec.ts': many.join('\n') }), { errorKeys: KEYS })
		);
		expect(big.length - small.length).toBeLessThan(80); // only the "Test codes in titles" counts change
	});

	it('is stale when either generated file differs from what the specs generate', () => {
		const root = clean();
		expect(rules(root)).toEqual([]);
		const project = () => loadProject(root, { errorKeys: KEYS });
		writeFileSync(join(root, 'specs/INDEX.md'), 'old\n');
		expect(rules(root)).toEqual(['stale-index', 'stale-index']); // INDEX.md old, TESTS.md missing
		writeFileSync(join(root, 'specs/INDEX.md'), renderIndex(project()));
		expect(rules(root)).toEqual(['stale-index']); // TESTS.md is still missing
		writeFileSync(join(root, 'specs/TESTS.md'), 'old\n');
		expect(rules(root)).toEqual(['stale-index']);
		writeFileSync(join(root, 'specs/TESTS.md'), renderTests(project()));
		expect(rules(root)).toEqual([]);
	});
});

describe('commands', () => {
	const opts = { errorKeys: KEYS };

	it('creates the next spec code of a type, counting removed specs, and the scaffold is a valid draft', () => {
		const root = clean({ 'specs/api/S-RW-API-007.md': removedText('S-RW-API-007') });
		const file = newSpec(root, 'API', 'Chats list', opts);
		expect(file).toBe('specs/api/S-RW-API-008.md');
		expect(rules(root)).toEqual([]);
		expect(newSpec(root, 'WEB', 'First', opts)).toBe('specs/web/S-RW-WEB-001.md');
		expect(() => newSpec(root, 'NOPE', 'x', opts)).toThrow(/NOPE/);
	});

	it('prints the next free test code of a kind, over tests and planned codes', () => {
		const root = clean();
		expect(nextTestCode(root, 'DEV', opts)).toBe('T-RW-DEV-002');
		expect(nextTestCode(root, 'GO', opts)).toBe('T-RW-GO-001');
		expect(() => nextTestCode(root, 'XYZ', opts)).toThrow(/XYZ/);
	});

	it('moves a spec along the lifecycle only where the template allows', () => {
		const root = clean({ 'specs/api/S-RW-API-001.md': specText({ status: 'approved' }) });
		expect(() => setStatus(root, 'S-RW-API-001', 'draft', opts)).not.toThrow();
		expect(() => setStatus(root, 'S-RW-API-001', 'implemented', opts)).toThrow(
			/draft.*implemented/
		);
	});

	it('refuses implemented while the tests are missing, and leaves the file unchanged', () => {
		const root = clean({
			'.agents/skills/a.dev.spec.ts': '',
			'specs/api/S-RW-API-001.md': specText({ status: 'approved' })
		});
		const before = readFileSync(join(root, 'specs/api/S-RW-API-001.md'), 'utf8');
		expect(() => setStatus(root, 'S-RW-API-001', 'implemented', opts)).toThrow(/test-missing/);
		expect(readFileSync(join(root, 'specs/api/S-RW-API-001.md'), 'utf8')).toBe(before);
	});

	it('removes a spec into a tombstone and refreshes the index', () => {
		const root = clean();
		removeSpec(root, 'S-RW-API-001', 'no longer true', undefined, opts);
		const text = readFileSync(join(root, 'specs/api/S-RW-API-001.md'), 'utf8');
		expect(text).toContain('status: removed');
		expect(text).toContain('reason: no longer true');
		expect(existsSync(join(root, 'specs/INDEX.md'))).toBe(true);
		// its test is now an orphan: the check says so until the test is deleted
		expect(rules(root)).toEqual(['test-orphan']);
	});

	it('shows a spec with a line for each related one', () => {
		const root = clean({
			'specs/api/S-RW-API-001.md': specText({ related: ['S-RW-API-002'] }),
			'specs/api/S-RW-API-002.md': specText(
				{ code: 'S-RW-API-002', status: 'draft', tests: [] },
				SECTIONS.replace(' [T-RW-DEV-001]', '')
			)
		});
		const out = showSpec(root, 'S-RW-API-001', opts);
		expect(out).toContain('## Rules');
		expect(out).toMatch(/S-RW-API-002.*draft/);
		expect(() => showSpec(root, 'S-RW-API-999', opts)).toThrow(/S-RW-API-999/);
	});

	it('lists the specs whose refs cover a changed path (a file or a folder)', () => {
		const root = clean({
			'specs/api/S-RW-API-001.md': specText({ refs: ['docs/a.md', 'backend/internal/server'] }),
			'backend/internal/server/x.go': ''
		});
		const hits = impact(root, ['backend/internal/server/x.go', 'docs/a.md', 'README.md'], opts);
		expect(hits).toEqual([
			{ path: 'backend/internal/server/x.go', specs: ['S-RW-API-001'] },
			{ path: 'docs/a.md', specs: ['S-RW-API-001'] },
			{ path: 'README.md', specs: [] }
		]);
	});
});
