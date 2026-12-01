import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BaseProgress } from '@/shared/ui/base/BaseProgress';

describe('BaseProgress', () => {
	it('T-RW-WEB-107 is a named progressbar exposing its minimum, maximum and current value', () => {
		render(<BaseProgress label="Progress" value={2} max={6} />);
		const bar = screen.getByRole('progressbar', { name: 'Progress' });
		expect(bar).toHaveAttribute('aria-valuemin', '0');
		expect(bar).toHaveAttribute('aria-valuemax', '6');
		expect(bar).toHaveAttribute('aria-valuenow', '2');
	});
});
