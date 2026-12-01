import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SlideFrame } from '@/features/wrapped/slides/SlideFrame';
import { SlideKind } from '@/features/wrapped/slides/slideKind';
import { slideThemeOf } from '@/features/wrapped/slides/slideThemeOf';
import { StageContext } from '@/features/wrapped/stage/StageContext';
import { stubMatchMedia } from '@/test_support/stubMatchMedia';

const mount = (staged = false) =>
	render(
		<StageContext value={staged}>
			<SlideFrame kind={SlideKind.LONGEST_STREAK} title="Streak">
				<p>first</p>
				<p>second</p>
			</SlideFrame>
		</StageContext>
	);

describe('SlideFrame', () => {
	afterEach(cleanup);

	it('T-RW-WEB-100 shows the heading and every child', () => {
		stubMatchMedia(false);
		mount();
		expect(screen.getByRole('heading', { name: 'Streak' })).toBeInTheDocument();
		expect(screen.getByText('first')).toBeInTheDocument();
		expect(screen.getByText('second')).toBeInTheDocument();
	});

	it('T-RW-WEB-101 reveals the title and each child one step after the other', () => {
		stubMatchMedia(false);
		const { container } = mount();
		const steps = [...container.querySelectorAll('[data-step]')].map((node) =>
			node.getAttribute('data-step')
		);
		expect(steps).toEqual(['0', '1', '2']);
	});

	it('T-RW-WEB-102 marks the frame still and sets no step with reduced motion', () => {
		stubMatchMedia(true);
		const { container } = mount();
		expect(container.querySelector('article')).toHaveAttribute('data-motion', 'still');
		expect(container.querySelectorAll('[data-step]')).toHaveLength(0);
		expect(screen.getByText('second')).toBeVisible();
	});

	it('T-RW-WEB-103 names the gradient variables of every slide kind after the kind', () => {
		for (const kind of Object.values(SlideKind)) {
			const theme = slideThemeOf(kind);
			expect(theme.from).toBe(`--slide-${kind}-from`);
			expect(theme.to).toBe(`--slide-${kind}-to`);
		}
	});

	it('T-RW-WEB-114 paints its own gradient only when no canvas is behind it', () => {
		stubMatchMedia(false);
		const alone = mount(false);
		expect(alone.container.querySelector('article')?.getAttribute('style')).toContain(
			'linear-gradient'
		);
		alone.unmount();
		const staged = mount(true);
		expect(staged.container.querySelector('article')?.getAttribute('style')).toBeNull();
	});
});
