import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gitInfo } from './git.ts';

function repo(): { root: string; commit: (files: Record<string, string>, iso: string) => void } {
	const root = mkdtempSync(join(tmpdir(), 'rw-spec-git-'));
	const git = (iso: string, ...args: string[]) =>
		execFileSync('git', args, {
			cwd: root,
			env: { ...process.env, GIT_AUTHOR_DATE: iso, GIT_COMMITTER_DATE: iso },
			stdio: 'pipe'
		});
	git('2020-01-01T00:00:00Z', 'init', '-q');
	git('2020-01-01T00:00:00Z', 'config', 'user.email', 'a@b.c');
	git('2020-01-01T00:00:00Z', 'config', 'user.name', 'a');
	return {
		root,
		commit(files, iso) {
			for (const [path, text] of Object.entries(files)) {
				mkdirSync(dirname(join(root, path)), { recursive: true });
				writeFileSync(join(root, path), text);
			}
			git(iso, 'add', '-A');
			git(iso, 'commit', '-q', '-m', 'x');
		}
	};
}

describe('the git time of a path', () => {
	it('is the time of its last commit, and moves forward with a later commit', () => {
		const { root, commit } = repo();
		commit({ 'a.md': '1', 'b.md': '1' }, '2021-01-01T00:00:00Z');
		commit({ 'a.md': '2' }, '2022-01-01T00:00:00Z');
		const git = gitInfo(root);
		expect(git.lastChange('b.md')).toBe(Date.parse('2021-01-01T00:00:00Z'));
		expect(git.lastChange('a.md')).toBe(Date.parse('2022-01-01T00:00:00Z'));
	});

	it('is newest while it has uncommitted changes, and unknown for a path git does not track', () => {
		const { root, commit } = repo();
		commit({ 'a.md': '1' }, '2021-01-01T00:00:00Z');
		writeFileSync(join(root, 'a.md'), 'edited');
		writeFileSync(join(root, 'new.md'), 'x');
		const git = gitInfo(root);
		expect(git.lastChange('a.md')).toBe(Infinity);
		expect(git.lastChange('new.md')).toBeUndefined();
		expect(git.lastChange('missing.md')).toBeUndefined();
	});

	it('is unknown everywhere outside a git checkout, so the audit reports no drift there', () => {
		const root = mkdtempSync(join(tmpdir(), 'rw-spec-nogit-'));
		writeFileSync(join(root, 'a.md'), 'x');
		expect(gitInfo(root).lastChange('a.md')).toBeUndefined();
	});
});
