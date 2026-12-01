import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { OutroSlide } from '@/features/wrapped/slides/OutroSlide';
import type { RecapEntry } from '@/features/wrapped/slides/recapEntry';
import { messages } from '@/shared/i18n/messages';
import { IconName } from '@/shared/ui/base/iconName';
import { renderWithProviders } from '@/test_support/renderWithProviders';
import { slideProps } from '@/test_support/slideProps';

const recap: RecapEntry[] = [
	{ icon: IconName.COMMITS, value: '1,234', label: 'commits' },
	{ icon: IconName.CALENDAR, value: 'Mar 5, 2024', label: 'busiest day' },
	{ icon: IconName.CODE, value: 'Go', label: 'top language' }
];

describe('OutroSlide', () => {
	it('T-RW-WEB-136 names the repository again, says it was wrapped and offers another Wrapped as a link to the home page', () => {
		renderWithProviders(<OutroSlide {...slideProps(null, 'octocat')} />);
		expect(screen.getByText('acme/rocket')).toBeInTheDocument();
		expect(screen.getByText('wrapped for you, octocat.')).toBeInTheDocument();
		const link = screen.getByRole('link', { name: messages.slides.outro.again });
		expect(link).toHaveAttribute('href', '/');
		expect(link.tagName).toBe('A');
	});

	it('T-RW-WEB-212 prints the period when there is one', () => {
		renderWithProviders(<OutroSlide {...slideProps(null, undefined, [], 'Since Jan 1, 2025')} />);
		expect(screen.getByText('Since Jan 1, 2025')).toBeInTheDocument();
	});

	it('T-RW-WEB-135 shows one recap card per entry in story order, with its value and label', () => {
		renderWithProviders(<OutroSlide {...slideProps(null, undefined, recap)} />);
		const cards = within(
			screen.getByRole('list', { name: messages.slides.outro.recapTitle })
		).getAllByRole('listitem');
		expect(cards.map((card) => card.textContent)).toEqual([
			'1,234commits',
			'Mar 5, 2024busiest day',
			'Gotop language'
		]);
	});
});
