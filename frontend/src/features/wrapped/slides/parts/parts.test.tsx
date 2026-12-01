import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DateBadge } from '@/features/wrapped/slides/parts/DateBadge';
import { HeroNumber } from '@/features/wrapped/slides/parts/HeroNumber';
import { RangeChip } from '@/features/wrapped/slides/parts/RangeChip';
import { StatChip } from '@/features/wrapped/slides/parts/StatChip';
import { StatChips } from '@/features/wrapped/slides/parts/StatChips';
import { stubMatchMedia } from '@/test_support/stubMatchMedia';

describe('slide parts', () => {
	it('T-RW-WEB-131 shows a date as a calendar leaf inside a time element carrying the date', () => {
		const { container } = render(<DateBadge date="2026-09-28T00:00:00Z" />);
		const leaf = container.querySelector('time');
		expect(leaf).toHaveAttribute('datetime', '2026-09-28T00:00:00Z');
		expect(leaf).toHaveTextContent('September 2026');
		expect(leaf).toHaveTextContent('28');
		expect(leaf).toHaveTextContent('Monday');
	});

	it('T-RW-WEB-132 shows the final figure and the unit at once with reduced motion', () => {
		stubMatchMedia(true);
		render(<HeroNumber value={1234} unit="hours" />);
		expect(screen.getByText('1,234')).toBeInTheDocument();
		expect(screen.getByText('hours')).toBeInTheDocument();
	});

	it('T-RW-WEB-133 pairs a label with a value as a term and a description', () => {
		render(
			<StatChips>
				<StatChip label="opened" value="80" />
			</StatChips>
		);
		expect(screen.getByRole('term')).toHaveTextContent('opened');
		expect(screen.getByRole('definition')).toHaveTextContent('80');
	});

	it('T-RW-WEB-134 shows the two ends of a range as two time elements in order', () => {
		const { container } = render(
			<RangeChip start="2024-01-01T00:00:00Z" end="2024-01-21T00:00:00Z" />
		);
		const times = [...container.querySelectorAll('time')].map((time) => time.textContent);
		expect(times).toEqual(['Jan 1, 2024', 'Jan 21, 2024']);
	});
});
