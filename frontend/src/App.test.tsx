import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '@/App';
import { messages } from '@/shared/i18n/messages';
import { FakeEventSource } from '@/test_support/fakeEventSource';

function renderAt(path: string) {
	window.history.pushState({}, '', path);
	render(<App />);
}

describe('App routes', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('T-RW-WEB-001 shows the home page title at /', () => {
		renderAt('/');
		expect(
			screen.getByRole('heading', {
				name: `${messages.home.hero.lead} ${messages.home.hero.accent}`
			})
		).toBeInTheDocument();
	});

	it('T-RW-WEB-002 gives the id to the wrapped page', () => {
		vi.stubGlobal('EventSource', FakeEventSource);
		renderAt('/wrapped/abc');
		expect(
			screen.getByRole('heading', { name: messages.wrapped.progressTitle })
		).toBeInTheDocument();
	});

	it('T-RW-WEB-003 shows the not-found text and a home link', () => {
		renderAt('/nope');
		expect(screen.getByText(messages.notFound.title)).toBeInTheDocument();
		expect(screen.getByRole('link', { name: messages.notFound.home })).toHaveAttribute('href', '/');
	});
});
