import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BaseChip } from '@/shared/ui/base/BaseChip';

describe('BaseChip', () => {
	it('T-RW-WEB-062 shows its text and hides its icon from assistive technology', () => {
		render(<BaseChip icon={<svg data-testid="icon" />}>Night owl</BaseChip>);
		expect(screen.getByText('Night owl')).toBeInTheDocument();
		expect(screen.getByTestId('icon').closest('[aria-hidden="true"]')).not.toBeNull();
	});
});
