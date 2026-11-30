import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { OutroSlide } from '@/features/wrapped/slides/OutroSlide';
import { messages } from '@/shared/i18n/messages';
import { renderWithProviders } from '@/test_support/renderWithProviders';
import { wrappedFixture } from '@/test_support/storyFixture';

describe('OutroSlide', () => {
	it('T-RW-WEB-043 shows the repository, the mode and a link to the home page', () => {
		renderWithProviders(<OutroSlide wrapped={wrappedFixture(false, 'octocat')} />);
		expect(screen.getByText('That was your Wrapped of acme/rocket, octocat.')).toBeInTheDocument();
		expect(screen.getByRole('link', { name: messages.slides.outro.again })).toHaveAttribute(
			'href',
			'/'
		);
	});
});
