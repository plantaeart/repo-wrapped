import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ActivityClockSlide } from '@/features/wrapped/slides/ActivityClockSlide';
import { activityClockData } from '@/test_support/highlightFixtures';
import { slideProps } from '@/test_support/slideProps';

describe('ActivityClockSlide', () => {
	it('T-RW-WEB-048 draws 24 bars, marks the peak hour and names the chronotype', () => {
		render(<ActivityClockSlide {...slideProps(activityClockData)} />);
		const bars = screen.getAllByRole('listitem');
		expect(bars).toHaveLength(24);
		const peaks = bars.filter((bar) => bar.getAttribute('aria-current') === 'true');
		expect(peaks).toHaveLength(1);
		expect(peaks[0]).toBe(bars[22]);
		expect(screen.getByText('Night owl')).toBeInTheDocument();
		expect(screen.getByText('22:00 UTC')).toBeInTheDocument();
	});
});
