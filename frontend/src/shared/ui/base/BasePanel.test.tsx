import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BasePanel } from '@/shared/ui/base/BasePanel';

describe('BasePanel', () => {
	it('T-RW-WEB-073 is a named region with a title and a plain container without one', () => {
		const { unmount } = render(<BasePanel title="Summary">Body</BasePanel>);
		expect(screen.getByRole('region', { name: 'Summary' })).toHaveTextContent('Body');
		unmount();
		render(<BasePanel>Body</BasePanel>);
		expect(screen.queryByRole('region')).not.toBeInTheDocument();
		expect(screen.getByText('Body')).toBeInTheDocument();
	});
});
