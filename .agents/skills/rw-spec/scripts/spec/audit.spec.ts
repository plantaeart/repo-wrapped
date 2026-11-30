import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { auditProject, renderAudit, type GitInfo } from './audit.ts';
import { checkProject, loadProject } from './check.ts';
import { checkIndex, writeIndex } from './commands.ts';
import { OPTS, DEV_TEST, clean, project, rules, specText } from './fixtures.ts';
import { renderIndex, renderTests } from './index.ts';

const audit = (root: string, git?: GitInfo) => auditProject(loadProject(root, OPTS), { git });
const subjects = (root: string, rule: string, git?: GitInfo) =>
	audit(root, git)
		.findings.filter((f) => f.rule === rule)
		.map((f) => f.subject);

describe('skipped tests', () => {
	const skipped = (call: string) =>
		clean({ '.agents/skills/a.dev.spec.ts': `${call}('T-RW-DEV-001 loads none', () => {});\n` });

	it('fail an implemented spec that names them, however they are skipped', () => {
		for (const call of ['it.skip', 'test.skip', 'it.todo', 'test.fixme', 'xit', 'describe.skip'])
			expect(rules(skipped(call)), call).toContain('test-skipped');
	});

	it('count too when the test sits inside a skipped describe, but not after it', () => {
		const text = `describe.skip('group', () => {
	it('T-RW-DEV-001 loads none', () => {});
});

it('T-RW-DEV-002 runs', () => {});
`;
		const spec = specText({
			tests: ['T-RW-DEV-001', 'T-RW-DEV-002']
		}).replace('[T-RW-DEV-001]', '[T-RW-DEV-001] [T-RW-DEV-002]');
		const found = checkProject(
			clean({ '.agents/skills/a.dev.spec.ts': text, 'specs/api/S-RW-API-001.md': spec }),
			OPTS
		);
		expect(found.filter((d) => d.rule === 'test-skipped').map((d) => d.message)).toEqual([
			expect.stringContaining('T-RW-DEV-001')
		]);
	});

	it('are fine while the spec is only approved, and a live test is never flagged', () => {
		const approved = clean({
			'specs/api/S-RW-API-001.md': specText({ status: 'approved' }),
			'.agents/skills/a.dev.spec.ts': `it.skip('T-RW-DEV-001 loads none', () => {});\n`
		});
		expect(rules(approved)).toEqual([]);
		expect(rules(clean())).toEqual([]);
	});
});

describe('the generated index', () => {
	it('does not change when a test moves inside its file (no line numbers in either file)', () => {
		const root = clean();
		const before = [renderIndex, renderTests].map((f) => f(loadProject(root, OPTS)));
		writeFileSync(join(root, '.agents/skills/a.dev.spec.ts'), `\n\n// moved down\n${DEV_TEST}`);
		expect([renderIndex, renderTests].map((f) => f(loadProject(root, OPTS)))).toEqual(before);
	});

	it('checkIndex says missing, then ok after generation, then names the first hand-edited line', () => {
		const root = clean();
		expect(checkIndex(root, OPTS)).toMatchObject({
			ok: false,
			message: expect.stringMatching(/missing/)
		});
		writeIndex(root, OPTS);
		expect(checkIndex(root, OPTS)).toEqual({ ok: true, message: expect.any(String) });
		const path = join(root, 'specs/INDEX.md');
		const lines = readFileSync(path, 'utf8').split('\n');
		const at = lines.findIndex((l) => l.includes('S-RW-API-001'));
		lines[at] = lines[at]!.replace('implemented', 'draft');
		writeFileSync(path, lines.join('\n'));
		const result = checkIndex(root, OPTS);
		expect(result.ok).toBe(false);
		expect(result.message).toContain(`line ${at + 1}`);
	});

	it('is rebuilt from scratch: regenerating over hand-edited files restores them exactly', () => {
		const root = clean();
		writeIndex(root, OPTS);
		const files = ['specs/INDEX.md', 'specs/TESTS.md'];
		const generated = files.map((f) => readFileSync(join(root, f), 'utf8'));
		for (const f of files) writeFileSync(join(root, f), `hand-written notes\n${generated[0]}`);
		writeIndex(root, OPTS);
		expect(files.map((f) => readFileSync(join(root, f), 'utf8'))).toEqual(generated);
	});

	it('checkIndex names the file that differs, TESTS.md as well as INDEX.md', () => {
		const root = clean();
		writeIndex(root, OPTS);
		writeFileSync(join(root, 'specs/TESTS.md'), 'tampered\n');
		const result = checkIndex(root, OPTS);
		expect(result.ok).toBe(false);
		expect(result.message).toContain('specs/TESTS.md');
	});
});

describe('the audit', () => {
	it('lists the code, docs and test files that no spec covers, and only those', () => {
		const root = project({
			'specs/api/S-RW-API-001.md': specText({ refs: ['docs/a.md', 'backend/internal/covered'] }),
			'docs/a.md': '',
			'docs/b.md': '',
			'.agents/skills/a.dev.spec.ts': DEV_TEST,
			'backend/internal/covered/a.go': '',
			'backend/internal/free/b.go': '',
			'backend/internal/free/b_test.go': `it('plain', () => {});\n`,
			'backend/internal/free/types.d.ts': '',
			'frontend/src/page.tsx': '',
			'backend/cmd/tool.go': ''
		});
		expect(subjects(root, 'code-unspecified')).toEqual([
			'backend/cmd/tool.go',
			'backend/internal/free/b.go',
			'frontend/src/page.tsx'
		]);
		expect(subjects(root, 'doc-unspecified')).toEqual(['docs/b.md']);
		expect(subjects(root, 'test-untagged')).toEqual(['backend/internal/free/b_test.go']);
	});

	it('counts what is covered, so progress shows', () => {
		const root = project({
			'specs/api/S-RW-API-001.md': specText({ refs: ['docs/a.md', 'backend/internal/covered'] }),
			'docs/a.md': '',
			'docs/b.md': '',
			'.agents/skills/a.dev.spec.ts': DEV_TEST,
			'backend/internal/covered/a.go': '',
			'backend/internal/free/b.go': ''
		});
		expect(audit(root).stats).toMatchObject({
			specs: 1,
			sourceFiles: 2,
			sourceCovered: 1,
			docs: 2,
			docsCovered: 1,
			testFiles: 1,
			testFilesTagged: 1
		});
	});

	it('warns about a spec with too many rules', () => {
		const many = Array.from({ length: 11 }, (_, i) => `- R${i + 1} When ${i}, the system shall.`);
		const body = `## Intent\n\nx\n\n## Rules\n\n${many.join('\n')}\n\n## Acceptance\n\n- A1 (${many.map((_, i) => `R${i + 1}`).join(', ')}) Given.\n`;
		const root = project({
			'specs/api/S-RW-API-001.md': specText({ status: 'draft', tests: [], refs: [] }, body)
		});
		expect(subjects(root, 'spec-large')).toEqual(['S-RW-API-001']);
		expect(subjects(clean(), 'spec-large')).toEqual([]);
	});

	it('warns when a ref changed after its spec, and not when it is older or the spec is not in git', () => {
		const root = clean({
			'specs/api/S-RW-API-001.md': specText({ refs: ['docs/a.md', '.agents/skills/a.dev.spec.ts'] })
		});
		const git = (times: Record<string, number | undefined>): GitInfo => ({
			lastChange: (path) => times[path]
		});
		const spec = 'specs/api/S-RW-API-001.md';
		expect(
			subjects(root, 'spec-drift', git({ [spec]: 100, 'docs/a.md': 200, '.agents/skills/a.dev.spec.ts': 50 }))
		).toEqual(['S-RW-API-001']);
		expect(subjects(root, 'spec-drift', git({ [spec]: 300, 'docs/a.md': 200 }))).toEqual([]);
		expect(subjects(root, 'spec-drift', git({ 'docs/a.md': 200 }))).toEqual([]);
		expect(subjects(root, 'spec-drift')).toEqual([]);
	});

	it('does not compare folder refs: a folder changes with every file in it, so it would warn forever', () => {
		const root = clean({
			'specs/api/S-RW-API-001.md': specText({ refs: ['docs/a.md', 'backend/internal/server'] }),
			'backend/internal/server/x.go': ''
		});
		const git: GitInfo = {
			lastChange: (path) => ({ 'specs/api/S-RW-API-001.md': 100, 'backend/internal/server': 900 })[path]
		};
		expect(subjects(root, 'spec-drift', git)).toEqual([]);
	});

	it('reports the specs that still plan tests that do not exist', () => {
		const root = clean({
			'specs/api/S-RW-API-001.md': specText({ status: 'approved' }),
			'.agents/skills/a.dev.spec.ts': ''
		});
		expect(subjects(root, 'spec-planned')).toEqual(['S-RW-API-001']);
		expect(subjects(clean(), 'spec-planned')).toEqual([]);
	});

	it('ignores removed specs when deciding what is covered', () => {
		const root = clean({
			'specs/api/S-RW-API-002.md': `---\ncode: S-RW-API-002\ntitle: Gone\ntype: API\nstatus: removed\nsummary: Gone.\nreason: no\nrefs: []\nrelated: []\ntests: []\n---\n`,
			'backend/internal/x.go': ''
		});
		expect(subjects(root, 'code-unspecified')).toEqual(['backend/internal/x.go']);
	});
});

describe('the audit report', () => {
	it('shows coverage, warnings, and the unspecified files grouped by folder or one by one', () => {
		const root = project({
			'specs/api/S-RW-API-001.md': specText({ refs: ['docs/a.md'] }),
			'docs/a.md': '',
			'.agents/skills/a.dev.spec.ts': DEV_TEST,
			'backend/internal/free/a.go': '',
			'backend/internal/free/b.go': '',
			'backend/internal/other/c.go': ''
		});
		const result = audit(root);
		const grouped = renderAudit(result);
		expect(grouped).toContain('code files named in refs     0/3 (0%)');
		expect(grouped).toContain('no warnings');
		expect(grouped).toMatch(/backend\/internal\/free\/ {2}2\n/);
		expect(grouped).not.toContain('backend/internal/free/a.go');
		expect(renderAudit(result, true)).toContain('backend/internal/free/a.go');
	});
});
