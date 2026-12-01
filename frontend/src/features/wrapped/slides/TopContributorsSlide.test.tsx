import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TopContributorsSlide } from '@/features/wrapped/slides/TopContributorsSlide';
import { topContributorsData } from '@/test_support/highlightFixtures';
import { slideProps } from '@/test_support/slideProps';

describe('TopContributorsSlide', () => {
	it('T-RW-WEB-045 lists the contributors globally and shows the rank for a user', () => {
		const global = render(<TopContributorsSlide {...slideProps(topContributorsData)} />);
		expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
			'Ada: 300 commits',
			'Linus: 200 commits'
		]);
		global.unmount();

		render(<TopContributorsSlide {...slideProps({ contributors: 17, rank: 3 }, 'octocat')} />);
		expect(screen.getByText('You rank 3 of 17 contributors')).toBeInTheDocument();
		expect(screen.queryByRole('list')).not.toBeInTheDocument();
	});
});
