import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BiggestCommitSlide } from '@/features/wrapped/slides/BiggestCommitSlide';
import { biggestCommitData } from '@/test_support/highlightFixtures';
import { slideProps } from '@/test_support/slideProps';

describe('BiggestCommitSlide', () => {
	it('T-RW-WEB-050 shows the headline, the author, the lines and the short sha', () => {
		render(<BiggestCommitSlide {...slideProps(biggestCommitData)} />);
		expect(screen.getByText('Rewrite everything')).toBeInTheDocument();
		expect(screen.getByText('Grace')).toBeInTheDocument();
		expect(screen.getByText('900')).toBeInTheDocument();
		expect(screen.getByText('100')).toBeInTheDocument();
		expect(screen.getByText('abcdef1')).toBeInTheDocument();
	});
});
