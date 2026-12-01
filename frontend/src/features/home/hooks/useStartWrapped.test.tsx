import { act, renderHook, waitFor } from '@testing-library/react';
import { useLocation } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useStartWrapped } from '@/features/home/hooks/useStartWrapped';
import { ErrorCode } from '@/shared/enums/errorCode';
import { json, REPO_URL } from '@/test_support/contributorsFixture';
import { testWrapper } from '@/test_support/renderWithProviders';

const mount = () =>
	renderHook(() => ({ start: useStartWrapped(REPO_URL), location: useLocation() }), {
		wrapper: testWrapper
	});

describe('useStartWrapped', () => {
	afterEach(() => vi.unstubAllGlobals());

	it('T-RW-WEB-021 posts the job with the login and opens /wrapped/<id>', async () => {
		const fetchMock = vi.fn().mockResolvedValue(json({ id: 'job1' }, { status: 202 }));
		vi.stubGlobal('fetch', fetchMock);
		const { result } = mount();
		act(() => result.current.start.mutate({ login: 'octocat' }));
		await waitFor(() => expect(result.current.location.pathname).toBe('/wrapped/job1'));
		expect(JSON.parse(fetchMock.mock.calls[0]?.[1].body)).toEqual({
			url: REPO_URL,
			login: 'octocat'
		});
	});

	it('T-RW-WEB-022 posts no login for the whole repository', async () => {
		const fetchMock = vi.fn().mockResolvedValue(json({ id: 'job1' }, { status: 202 }));
		vi.stubGlobal('fetch', fetchMock);
		const { result } = mount();
		act(() => result.current.start.mutate({ login: '' }));
		await waitFor(() => expect(result.current.location.pathname).toBe('/wrapped/job1'));
		expect(JSON.parse(fetchMock.mock.calls[0]?.[1].body)).toEqual({ url: REPO_URL });
	});

	it('T-RW-WEB-210 posts from and to only when the period sets them', async () => {
		const fetchMock = vi.fn().mockResolvedValue(json({ id: 'job1' }, { status: 202 }));
		vi.stubGlobal('fetch', fetchMock);
		const { result } = mount();
		act(() =>
			result.current.start.mutate({ login: '', period: { from: '2025-01-01', to: '2025-01-31' } })
		);
		await waitFor(() => expect(result.current.location.pathname).toBe('/wrapped/job1'));
		expect(JSON.parse(fetchMock.mock.calls[0]?.[1].body)).toEqual({
			url: REPO_URL,
			from: '2025-01-01',
			to: '2025-01-31'
		});
	});

	it('T-RW-WEB-023 exposes the problem and stays on the page when the start fails', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue(json({ code: 'job.capacity' }, { status: 503 }))
		);
		const { result } = mount();
		act(() => result.current.start.mutate({ login: '' }));
		await waitFor(() =>
			expect(result.current.start.error).toMatchObject({ code: ErrorCode.JOB_CAPACITY })
		);
		expect(result.current.location.pathname).toBe('/');
	});
});
