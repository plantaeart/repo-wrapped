import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BaseInput } from '@/shared/ui/base/BaseInput';

describe('BaseInput', () => {
	it('T-RW-WEB-060 is named by its label and described by its hint and error', () => {
		render(
			<BaseInput label="Repository" hint="A URL" error="Not valid" value="" onChange={() => {}} />
		);
		const input = screen.getByLabelText('Repository');
		expect(input).toHaveAccessibleDescription('A URL Not valid');
		expect(input).toHaveAttribute('aria-invalid', 'true');
	});

	it('T-RW-WEB-061 reports the typed value', async () => {
		const onChange = vi.fn();
		render(<BaseInput label="Repository" value="" onChange={onChange} />);
		await userEvent.setup().type(screen.getByLabelText('Repository'), 'a');
		expect(onChange).toHaveBeenCalledWith('a');
	});
});
