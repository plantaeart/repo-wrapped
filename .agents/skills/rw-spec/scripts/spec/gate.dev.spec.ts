import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkProject } from './check.ts';
import { MISSING_CODE, clean, specText } from './fixtures.ts';

const REPO_ROOT = join(import.meta.dirname, '../../../../..');
const NO_KEYS = { errorKeys: new Set<string>() };

describe('the spec gate', () => {
	it('T-RW-DEV-001 passes on this repository: every spec, test code and generated file is consistent', () => {
		expect(checkProject(REPO_ROOT, { errorKeys: new Set<string>(), index: 'required' })).toEqual([]);
	});

	it('T-RW-DEV-002 fails an implemented spec that names a test code no test defines', () => {
		const root = clean({
			'specs/api/S-RW-API-001.md': specText({ tests: [MISSING_CODE] }).replace(/T-RW-DEV-001/, MISSING_CODE)
		});
		expect(checkProject(root, NO_KEYS).map((d) => d.rule)).toContain('test-missing');
	});

	it('T-RW-DEV-003 fails a test that carries a code no spec names', () => {
		const root = clean({ '.agents/skills/orphan.dev.spec.ts': `it('${MISSING_CODE} x', () => {});` });
		expect(checkProject(root, NO_KEYS).map((d) => d.rule)).toContain('test-orphan');
	});
});
