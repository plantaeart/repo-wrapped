import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { OverviewSlide } from '@/features/wrapped/slides/OverviewSlide';
import { overviewData } from '@/test_support/highlightFixtures';
import { slideProps } from '@/test_support/slideProps';
import { stubMatchMedia } from '@/test_support/stubMatchMedia';

describe('OverviewSlide', () => {
	beforeEach(() => stubMatchMedia(true));

	it('T-RW-WEB-044 shows the contributors globally and the share for a user', () => {
		const global = render(<OverviewSlide {...slideProps(overviewData)} />);
		for (const figure of ['1,234', '56,789', '4,321', '17'])
			expect(screen.getByText(figure)).toBeInTheDocument();
		expect(screen.queryByText('12.5%')).not.toBeInTheDocument();
		global.unmount();

		render(<OverviewSlide {...slideProps(overviewData, 'octocat')} />);
		for (const figure of ['1,234', '56,789', '4,321', '12.5%'])
			expect(screen.getByText(figure)).toBeInTheDocument();
		expect(screen.queryByText('17')).not.toBeInTheDocument();
	});
});
