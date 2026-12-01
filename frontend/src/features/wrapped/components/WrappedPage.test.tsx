import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import { StrictMode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WrappedPage } from '@/features/wrapped/components/WrappedPage';
import { AppRoute } from '@/shared/constants/appRoute';
import { ErrorCode } from '@/shared/enums/errorCode';
import { JobEventType } from '@/shared/enums/jobEventType';
import { messages } from '@/shared/i18n/messages';
import { FakeEventSource } from '@/test_support/fakeEventSource';
import { wrappedFixture } from '@/test_support/storyFixture';

let sources: FakeEventSource[];

const page = (
	<MemoryRouter initialEntries={['/wrapped/abc']}>
		<Routes>
			<Route path={AppRoute.WRAPPED} element={<WrappedPage />} />
		</Routes>
	</MemoryRouter>
);
const mount = () => render(page);
const emit = (type: string, body: object) =>
	act(() => sources[0]?.emit(type, JSON.stringify({ seq: 1, type, ...body })));

describe('WrappedPage', () => {
	beforeEach(() => {
		sources = [];
		vi.stubGlobal('EventSource', function (url: string) {
			const source = new FakeEventSource(url);
			sources.push(source);
			return source;
		});
	});
	afterEach(async () => {
		// Let the deferred cancel of every page left by cleanup fire before the next test stubs fetch.
		cleanup();
		await new Promise((resolve) => setTimeout(resolve, 0));
		vi.unstubAllGlobals();
	});

	it('T-RW-WEB-028 shows the stage label and the counter while the job runs', () => {
		mount();
		emit(JobEventType.PROGRESS, { stage: 'commits', count: 200 });
		expect(screen.getByText(messages.stage.commits)).toBeInTheDocument();
		expect(screen.getByText('200')).toBeInTheDocument();
	});

	it('T-RW-WEB-029 shows the mapped message and a link home when the job fails', () => {
		mount();
		emit(JobEventType.FAILED, { failure: { code: ErrorCode.REPO_NOT_FOUND, message: 'gone' } });
		expect(screen.getByText(messages.problem.repo.notFound)).toBeInTheDocument();
		expect(screen.getByRole('link', { name: messages.wrapped.backHome })).toHaveAttribute(
			'href',
			'/'
		);
	});

	it('T-RW-WEB-030 shows the player on the first slide when the job succeeds', () => {
		mount();
		emit(JobEventType.RESULT, { result: wrappedFixture(false) });
		expect(screen.getByText('The story of acme/rocket')).toBeInTheDocument();
	});

	it('T-RW-WEB-031 shows the partial notice only for a partial result', () => {
		const first = mount();
		emit(JobEventType.RESULT, { result: wrappedFixture(true) });
		expect(screen.getByText(messages.wrapped.partial)).toBeInTheDocument();
		first.unmount();

		sources = [];
		mount();
		emit(JobEventType.RESULT, { result: wrappedFixture(false) });
		expect(screen.queryByText(messages.wrapped.partial)).not.toBeInTheDocument();
	});

	it('T-RW-WEB-090 announces the stage and the counter in a status panel', () => {
		mount();
		emit(JobEventType.PROGRESS, { stage: 'commits', count: 200 });
		const status = screen.getByRole('status');
		expect(status).toHaveTextContent(messages.stage.commits);
		expect(status).toHaveTextContent('200');
	});

	it('T-RW-WEB-108 shows a progress bar at the position of the current stage', () => {
		mount();
		emit(JobEventType.PROGRESS, { stage: 'commits', count: 200 });
		const bar = screen.getByRole('progressbar', { name: messages.wrapped.progressLabel });
		expect(bar).toHaveAttribute('aria-valuenow', '3');
		expect(bar).toHaveAttribute('aria-valuemax', '6');
	});

	it('T-RW-WEB-091 announces the failure and the way home in an alert panel', () => {
		mount();
		emit(JobEventType.FAILED, { failure: { code: ErrorCode.REPO_NOT_FOUND, message: 'gone' } });
		const alert = screen.getByRole('alert');
		expect(alert).toHaveTextContent(messages.problem.repo.notFound);
		expect(
			within(alert).getByRole('link', { name: messages.wrapped.backHome })
		).toBeInTheDocument();
	});

	it('T-RW-WEB-092 does not use the raw job id as a heading while the job runs', () => {
		mount();
		expect(screen.queryByRole('heading', { name: /abc/ })).not.toBeInTheDocument();
		expect(
			screen.getByRole('heading', { name: messages.wrapped.progressTitle })
		).toBeInTheDocument();
	});

	it('T-RW-WEB-093 shows the animated background while running or failed, not while the story plays', () => {
		const background = (view: ReturnType<typeof mount>) =>
			view.container.querySelector('svg[data-animation]');
		const running = mount();
		expect(background(running)).not.toBeNull();
		emit(JobEventType.FAILED, { failure: { code: ErrorCode.REPO_NOT_FOUND, message: 'gone' } });
		expect(background(running)).not.toBeNull();
		running.unmount();

		sources = [];
		const done = mount();
		emit(JobEventType.RESULT, { result: wrappedFixture(false) });
		expect(background(done)).toBeNull();
	});

	it('T-RW-WEB-032 sends a DELETE when a running job page is left', async () => {
		const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
		vi.stubGlobal('fetch', fetchMock);
		const view = render(<StrictMode>{page}</StrictMode>);
		await new Promise((resolve) => setTimeout(resolve, 0));
		expect(fetchMock).not.toHaveBeenCalled();
		view.unmount();
		await waitFor(() =>
			expect(fetchMock).toHaveBeenCalledWith('/api/v1/wrapped/abc', { method: 'DELETE' })
		);
	});
});
