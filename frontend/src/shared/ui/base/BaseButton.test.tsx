import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BaseButtonVariant } from '@/shared/ui/base/baseButtonVariant';
import { BaseButton } from '@/shared/ui/base/BaseButton';
import { ButtonType } from '@/shared/constants/htmlAttributes';

describe('BaseButton', () => {
	it('T-RW-WEB-057 is a native button of type button unless a type is given', () => {
		for (const variant of Object.values(BaseButtonVariant)) {
			const { unmount } = render(<BaseButton variant={variant}>Go</BaseButton>);
			expect(screen.getByRole('button', { name: 'Go' })).toHaveAttribute('type', ButtonType.BUTTON);
			unmount();
		}
		render(<BaseButton type={ButtonType.SUBMIT}>Send</BaseButton>);
		expect(screen.getByRole('button', { name: 'Send' })).toHaveAttribute('type', ButtonType.SUBMIT);
	});

	it('T-RW-WEB-058 is disabled and busy while loading', () => {
		render(<BaseButton loading>Go</BaseButton>);
		const button = screen.getByRole('button');
		expect(button).toBeDisabled();
		expect(button).toHaveAttribute('aria-busy', 'true');
	});

	it('T-RW-WEB-059 takes its accessible name from the label of an icon button', () => {
		render(
			<BaseButton variant={BaseButtonVariant.ICON} label="Close">
				<svg />
			</BaseButton>
		);
		expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
	});
});
