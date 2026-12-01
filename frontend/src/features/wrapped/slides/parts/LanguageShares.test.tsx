import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LanguageShares } from '@/features/wrapped/slides/parts/LanguageShares';
import { stubMatchMedia } from '@/test_support/stubMatchMedia';

describe('LanguageShares', () => {
	it('T-RW-WEB-143 shows the top language as the hero and one named meter per language with its percentage', () => {
		stubMatchMedia(true);
		render(
			<LanguageShares
				languages={[
					{ name: 'Go', percent: 60 },
					{ name: 'TypeScript', percent: 30 },
					{ name: 'other', percent: 10 }
				]}
			/>
		);
		expect(screen.getByText('60')).toBeInTheDocument();
		expect(screen.getByText('% Go')).toBeInTheDocument();
		const meter = screen.getByRole('meter', { name: 'TypeScript' });
		expect(meter).toHaveAttribute('aria-valuenow', '30');
		expect(meter).toHaveAttribute('aria-valuemax', '100');
		expect(meter.firstElementChild).toHaveStyle({ transform: 'scaleX(0.3)' });
		expect(screen.getByRole('meter', { name: 'Other' })).toHaveAttribute('aria-valuenow', '10');
	});
});
