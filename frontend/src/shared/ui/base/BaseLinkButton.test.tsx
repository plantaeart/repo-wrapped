import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BaseLinkButton } from '@/shared/ui/base/BaseLinkButton';
import { renderWithProviders } from '@/test_support/renderWithProviders';

describe('BaseLinkButton', () => {
	it('T-RW-WEB-137 is a link to its target, not a button element', () => {
		renderWithProviders(<BaseLinkButton to="/somewhere">Go there</BaseLinkButton>);
		const link = screen.getByRole('link', { name: 'Go there' });
		expect(link).toHaveAttribute('href', '/somewhere');
		expect(screen.queryByRole('button')).not.toBeInTheDocument();
	});
});
