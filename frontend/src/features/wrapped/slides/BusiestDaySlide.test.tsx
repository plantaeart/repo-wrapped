import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { BusiestDaySlide } from '@/features/wrapped/slides/BusiestDaySlide';
import { busiestDayData } from '@/test_support/highlightFixtures';
import { slideProps } from '@/test_support/slideProps';
import { stubMatchMedia } from '@/test_support/stubMatchMedia';

describe('BusiestDaySlide', () => {
	beforeEach(() => stubMatchMedia(true));

	it('T-RW-WEB-046 shows the date as a calendar leaf and the commit count', () => {
		render(<BusiestDaySlide {...slideProps(busiestDayData)} />);
		const leaf = document.querySelector('time');
		expect(leaf).toHaveAttribute('datetime', busiestDayData.date);
		expect(leaf).toHaveTextContent('March 2024');
		expect(leaf).toHaveTextContent('Tuesday');
		expect(screen.getByText('42')).toBeInTheDocument();
	});
});
