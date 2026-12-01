import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { RepoName } from '@/features/home/components/RepoName';
import { stubMatchMedia } from '@/test_support/stubMatchMedia';

describe('RepoName', () => {
	afterEach(cleanup);

	it('T-RW-WEB-110 gives the whole name one accessible text, hides the letters and animates them unless motion is reduced', () => {
		stubMatchMedia(false);
		const { container, unmount } = render(<RepoName owner="acme" name="rocket" />);
		expect(screen.getByText('acme/rocket')).toBeInTheDocument();
		expect(container.querySelector('[aria-hidden="true"]')?.textContent).toBe('acme/rocket');
		expect(container.querySelectorAll('[data-animated]')).toHaveLength('acme/rocket'.length);
		unmount();

		stubMatchMedia(true);
		const reduced = render(<RepoName owner="acme" name="rocket" />);
		expect(reduced.container.querySelectorAll('[data-animated]')).toHaveLength(0);
	});
});
