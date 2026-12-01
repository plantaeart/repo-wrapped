import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PullRequestsSlide } from '@/features/wrapped/slides/PullRequestsSlide';
import { pullRequestsData } from '@/test_support/highlightFixtures';
import { slideProps } from '@/test_support/slideProps';

describe('PullRequestsSlide', () => {
	it('T-RW-WEB-051 shows the median merge time as the hero in hours or days, the counts as chips, and no median when nothing merged', () => {
		const hours = render(<PullRequestsSlide {...slideProps(pullRequestsData(4))} />);
		expect(screen.getByText('80')).toBeInTheDocument();
		expect(screen.getByText('60')).toBeInTheDocument();
		expect(screen.getByText('hours')).toBeInTheDocument();
		expect(screen.getByText('median time to merge')).toBeInTheDocument();
		hours.unmount();

		const days = render(<PullRequestsSlide {...slideProps(pullRequestsData(72))} />);
		expect(screen.getByText('days')).toBeInTheDocument();
		days.unmount();

		render(<PullRequestsSlide {...slideProps({ ...pullRequestsData(0), merged: 0 })} />);
		expect(screen.queryByText('median time to merge')).not.toBeInTheDocument();
	});
});
