import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { LongestStreakSlide } from '@/features/wrapped/slides/LongestStreakSlide';
import { longestStreakData } from '@/test_support/highlightFixtures';
import { slideProps } from '@/test_support/slideProps';
import { stubMatchMedia } from '@/test_support/stubMatchMedia';

describe('LongestStreakSlide', () => {
	beforeEach(() => stubMatchMedia(true));

	it('T-RW-WEB-047 shows the length in days and the first and last day', () => {
		render(<LongestStreakSlide {...slideProps(longestStreakData)} />);
		expect(screen.getByText('21')).toBeInTheDocument();
		expect(screen.getByText('Jan 1, 2024')).toBeInTheDocument();
		expect(screen.getByText('Jan 21, 2024')).toBeInTheDocument();
	});
});
