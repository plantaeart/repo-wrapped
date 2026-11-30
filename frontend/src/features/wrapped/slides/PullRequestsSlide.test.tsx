import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PullRequestsSlide } from '@/features/wrapped/slides/PullRequestsSlide';
import { pullRequestsData } from '@/test_support/highlightFixtures';

describe('PullRequestsSlide', () => {
	it('T-RW-WEB-051 shows the counts and the median merge time in hours or days, and no median when nothing merged', () => {
		const hours = render(<PullRequestsSlide data={pullRequestsData(4)} />);
		expect(screen.getByText('80')).toBeInTheDocument();
		expect(screen.getByText('60')).toBeInTheDocument();
		expect(screen.getByText('Median time to merge: 4 hours')).toBeInTheDocument();
		hours.unmount();

		const days = render(<PullRequestsSlide data={pullRequestsData(72)} />);
		expect(screen.getByText('Median time to merge: 3 days')).toBeInTheDocument();
		days.unmount();

		render(<PullRequestsSlide data={{ ...pullRequestsData(0), merged: 0 }} />);
		expect(screen.queryByText(/Median time to merge/)).not.toBeInTheDocument();
	});
});
