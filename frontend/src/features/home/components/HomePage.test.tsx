import { cleanup, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { HomePage } from '@/features/home/components/HomePage';
import { HighlightKind } from '@/shared/enums/highlightKind';
import { messages } from '@/shared/i18n/messages';
import { renderWithProviders } from '@/test_support/renderWithProviders';

describe('HomePage', () => {
	afterEach(cleanup);

	it('T-RW-WEB-078 shows one level-one heading with the accent word in its own element', () => {
		renderWithProviders(<HomePage />);
		const headings = screen.getAllByRole('heading', { level: 1 });
		expect(headings).toHaveLength(1);
		const accent = within(headings[0] as HTMLElement).getByText(messages.home.hero.accent);
		expect(accent.tagName).toBe('SPAN');
	});

	it('T-RW-WEB-079 shows the three feature pills', () => {
		renderWithProviders(<HomePage />);
		for (const text of Object.values(messages.home.pills)) {
			expect(screen.getByText(text)).toBeInTheDocument();
		}
	});

	it('T-RW-WEB-080 states how many highlight kinds the story holds', () => {
		renderWithProviders(<HomePage />);
		const count = Object.keys(HighlightKind).length;
		expect(
			screen.getByText(messages.home.hero.stat.replace('{count}', String(count)))
		).toBeInTheDocument();
	});

	it('T-RW-WEB-081 keeps the content in the main landmark, over the animated background', () => {
		const { container } = renderWithProviders(<HomePage />);
		const main = screen.getByRole('main');
		expect(main).toContainElement(screen.getByRole('heading', { level: 1 }));
		expect(main.querySelector('svg[data-animation]')).not.toBeNull();
		expect(container).toContainElement(main);
	});
});
