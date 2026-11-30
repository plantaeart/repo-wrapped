import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { BusiestDaySlide } from '@/features/wrapped/slides/BusiestDaySlide';
import { busiestDayData } from '@/test_support/highlightFixtures';
import { stubMatchMedia } from '@/test_support/stubMatchMedia';

describe('BusiestDaySlide', () => {
	beforeEach(() => stubMatchMedia(true));

	it('T-RW-WEB-046 shows the formatted date and the commit count', () => {
		render(<BusiestDaySlide data={busiestDayData} />);
		expect(screen.getByText('Mar 5, 2024')).toBeInTheDocument();
		expect(screen.getByText('42')).toBeInTheDocument();
	});
});
