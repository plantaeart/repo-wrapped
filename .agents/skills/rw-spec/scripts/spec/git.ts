import { execFileSync } from 'node:child_process';
import type { GitInfo } from './audit.ts';

/**
 * Last change of a path from git, in epoch ms: Infinity while it has uncommitted changes (so it counts as newer than any
 * other path); undefined when git does not track it or `root` is no git checkout (the audit then reports no drift).
 */
export function gitInfo(root: string): GitInfo {
	const run = (...args: string[]) =>
		execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: 'pipe' }).trim();
	const cache = new Map<string, number | undefined>();
	return {
		lastChange(path) {
			if (!cache.has(path)) {
				let when: number | undefined;
				try {
					const log = run('log', '-1', '--format=%ct', '--', path);
					if (log) when = run('status', '--porcelain', '--', path) ? Infinity : Number(log) * 1000;
				} catch {
					when = undefined;
				}
				cache.set(path, when);
			}
			return cache.get(path);
		}
	};
}
