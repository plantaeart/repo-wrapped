import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { IntroSlide } from '@/features/wrapped/slides/IntroSlide';
import { slideProps } from '@/test_support/slideProps';
import { stubMatchMedia } from '@/test_support/stubMatchMedia';

const DECODED = '[aria-hidden="true"][data-motion]';

describe('IntroSlide', () => {
	it('T-RW-WEB-042 names the repository when global and greets the user with a picture otherwise', () => {
		const global = render(<IntroSlide {...slideProps(null)} />);
		expect(screen.getByText('The story of acme/rocket')).toBeInTheDocument();
		expect(global.container.querySelector('img')).toBeNull();
		global.unmount();

		const user = render(<IntroSlide {...slideProps(null, 'octocat')} />);
		expect(screen.getByText('octocat, this is your story in acme/rocket')).toBeInTheDocument();
		expect(user.container.querySelector('img')).toHaveAttribute(
			'src',
			'https://github.com/octocat.png'
		);
	});

	it('T-RW-WEB-211 prints the period under the greeting only when there is one', () => {
		const withPeriod = render(
			<IntroSlide {...slideProps(null, undefined, [], 'Jan 1, 2025 – Dec 31, 2025')} />
		);
		expect(screen.getByText('Jan 1, 2025 – Dec 31, 2025')).toBeInTheDocument();
		withPeriod.unmount();
		render(<IntroSlide {...slideProps(null)} />);
		expect(screen.queryByText(/2025/)).not.toBeInTheDocument();
	});

	it('T-RW-WEB-147 reads the real name once, decodes it on screen and shows it at once with reduced motion', () => {
		stubMatchMedia(false);
		const running = render(<IntroSlide {...slideProps(null)} />);
		expect(screen.getAllByText('acme/rocket')).toHaveLength(1);
		const scrambled = running.container.querySelector(DECODED)?.textContent;
		expect(scrambled).toHaveLength('acme/rocket'.length);
		expect(scrambled).not.toBe('acme/rocket');
		running.unmount();

		stubMatchMedia(true);
		const still = render(<IntroSlide {...slideProps(null)} />);
		expect(screen.getAllByText('acme/rocket')).toHaveLength(1);
		expect(still.container.querySelector(DECODED)?.textContent).toBe('acme/rocket');
	});
});
