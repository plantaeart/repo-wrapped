import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { IntroSlide } from '@/features/wrapped/slides/IntroSlide';
import { wrappedFixture } from '@/test_support/storyFixture';

describe('IntroSlide', () => {
	it('T-RW-WEB-042 names the repository when global and greets the user with an avatar otherwise', () => {
		const global = render(<IntroSlide wrapped={wrappedFixture(false)} />);
		expect(screen.getByText('The story of acme/rocket')).toBeInTheDocument();
		expect(screen.queryByRole('img')).not.toBeInTheDocument();
		global.unmount();

		render(<IntroSlide wrapped={wrappedFixture(false, 'octocat')} />);
		expect(screen.getByText('octocat, this is your story in acme/rocket')).toBeInTheDocument();
		expect(screen.getByRole('img', { name: 'Avatar of octocat' })).toHaveAttribute(
			'src',
			'https://github.com/octocat.png'
		);
	});
});
