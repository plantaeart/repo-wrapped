import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BiggestCommitSlide } from '@/features/wrapped/slides/BiggestCommitSlide';
import { biggestCommitData } from '@/test_support/highlightFixtures';

describe('BiggestCommitSlide', () => {
	it('T-RW-WEB-050 shows the headline, the author, the lines and the short sha', () => {
		render(<BiggestCommitSlide data={biggestCommitData} />);
		expect(screen.getByText('Rewrite everything')).toBeInTheDocument();
		expect(screen.getByText('by Grace')).toBeInTheDocument();
		expect(screen.getByText('900 added, 100 removed')).toBeInTheDocument();
		expect(screen.getByText('Commit abcdef1')).toBeInTheDocument();
	});
});
