import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LanguagesSlide } from '@/features/wrapped/slides/LanguagesSlide';
import { languagesData } from '@/test_support/highlightFixtures';

describe('LanguagesSlide', () => {
	it('T-RW-WEB-052 lists each language with its percentage and keeps other last', () => {
		render(<LanguagesSlide data={languagesData} />);
		expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
			'Go: 60%',
			'TypeScript: 30%',
			'Other: 10%'
		]);
	});
});
