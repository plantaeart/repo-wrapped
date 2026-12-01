import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const SRC = `${process.cwd()}/src/`;
const sources: Record<string, string> = Object.fromEntries(
	readdirSync(SRC, { recursive: true, encoding: 'utf8' })
		.filter((file) => /\.(css|tsx?)$/.test(file))
		.map((file) => [`/src/${file}`, readFileSync(`${SRC}${file}`, 'utf8')])
);

const COLORS = '/src/shared/ui/theme/colors.css';
const TYPOGRAPHY = '/src/shared/ui/theme/typography.css';
const isTest = (path: string) => /\.test\.tsx?$|\/test_support\//.test(path);
const COLOR_LITERAL = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|hwb|oklch|oklab|lab|lch)\(/;
const FONT_LITERAL =
	/\b(?:font-family|font-size|font-weight|line-height|letter-spacing)\s*:[ \t]*(?![ \t]|var\(|inherit\b)|\bfont\s*:[ \t]*(?![ \t]|var\(|inherit\b)/;

const offenders = (match: RegExp, skip: string, onlyCss: boolean) =>
	Object.entries(sources)
		.filter(([path]) => path !== skip && !isTest(path) && (!onlyCss || path.endsWith('.css')))
		.filter(([, text]) => match.test(text))
		.map(([path]) => path);

describe('theme files', () => {
	it('T-RW-WEB-098 keeps every color literal in theme/colors.css', () => {
		expect(offenders(COLOR_LITERAL, COLORS, false)).toEqual([]);
	});

	it('T-RW-WEB-099 keeps every font literal in theme/typography.css and loads both theme files first', () => {
		expect(offenders(FONT_LITERAL, TYPOGRAPHY, true)).toEqual([]);
		const main = sources['/src/main.tsx'] ?? '';
		const order = ['theme/colors.css', 'theme/typography.css', 'ui/tokens.css'].map((file) =>
			main.indexOf(file)
		);
		expect(order.every((index) => index >= 0)).toBe(true);
		expect([...order].sort((a, b) => a - b)).toEqual(order);
	});
});
