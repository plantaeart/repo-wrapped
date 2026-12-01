import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ContributorBadge } from '@/shared/ui/ContributorBadge';

describe('ContributorBadge', () => {
	it('T-RW-WEB-128 shows the name as readable text next to a picture with no alternative text', () => {
		const { container } = render(
			<ContributorBadge name="Ada Lovelace" avatarSrc="https://a/ada.png" />
		);
		expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
		const picture = container.querySelector('img');
		expect(picture).toHaveAttribute('src', 'https://a/ada.png');
		expect(picture).toHaveAttribute('alt', '');
	});

	it('T-RW-WEB-129 shows the initials on a disc when there is no picture address', () => {
		const { container } = render(<ContributorBadge name="Ada Lovelace" />);
		expect(container.querySelector('img')).toBeNull();
		expect(screen.getByText('AL')).toBeInTheDocument();
	});

	it('T-RW-WEB-130 switches to the initials when the picture fails to load', () => {
		const { container } = render(
			<ContributorBadge name="grace-hopper" avatarSrc="https://a/x.png" />
		);
		const picture = container.querySelector('img');
		if (!picture) throw new Error('no picture');
		fireEvent.error(picture);
		expect(container.querySelector('img')).toBeNull();
		expect(screen.getByText('GH')).toBeInTheDocument();
	});
});
