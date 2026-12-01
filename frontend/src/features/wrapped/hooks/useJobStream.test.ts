import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { JobStreamStatus } from '@/features/wrapped/hooks/jobStreamStatus';
import { useJobStream } from '@/features/wrapped/hooks/useJobStream';
import { ErrorCode } from '@/shared/enums/errorCode';
import { JobEventType } from '@/shared/enums/jobEventType';
import { JobStage } from '@/shared/enums/jobStage';
import { FakeEventSource } from '@/test_support/fakeEventSource';

const wrapped = {
	repo: {
		ref: { provider: 'github', owner: 'acme', name: 'rocket' },
		description: '',
		url: 'https://github.com/acme/rocket',
		defaultBranch: 'main',
		stars: 3,
		createdAt: '2020-01-01T00:00:00Z'
	},
	filter: {},
	generatedAt: '2024-01-01T00:00:00Z',
	partial: false,
	highlights: [{ kind: 'overview', data: { commits: 1 } }]
};

let sources: FakeEventSource[];
const createEventSource = (url: string) => {
	const source = new FakeEventSource(url);
	sources.push(source);
	return source as unknown as EventSource;
};

const mount = () => renderHook(() => useJobStream('abc', createEventSource));
const emit = (type: string, data: string) => act(() => sources[0]?.emit(type, data));

describe('useJobStream', () => {
	beforeEach(() => {
		sources = [];
	});

	it('T-RW-WEB-009 opens one EventSource on the events URL and starts as connecting', () => {
		const { result } = mount();
		expect(sources.map((s) => s.url)).toEqual(['/api/v1/wrapped/abc/events']);
		expect(result.current).toEqual({ status: JobStreamStatus.CONNECTING });
	});

	it('T-RW-WEB-010 reports the stage and counter of a progress event', () => {
		const { result } = mount();
		emit(
			JobEventType.PROGRESS,
			JSON.stringify({ seq: 1, type: 'progress', stage: 'commits', count: 200 })
		);
		expect(result.current).toEqual({
			status: JobStreamStatus.RUNNING,
			stage: JobStage.COMMITS,
			current: 200,
			total: 0
		});
	});

	it('T-RW-WEB-209 keeps the total of a progress event', () => {
		const { result } = mount();
		emit(
			JobEventType.PROGRESS,
			JSON.stringify({ seq: 1, type: 'progress', stage: 'commits', count: 200, total: 5000 })
		);
		expect(result.current).toMatchObject({ current: 200, total: 5000 });
	});

	it('T-RW-WEB-011 is done with the Wrapped and closes the stream on a result event', () => {
		const { result } = mount();
		emit(JobEventType.RESULT, JSON.stringify({ seq: 2, type: 'result', result: wrapped }));
		expect(result.current).toMatchObject({
			status: JobStreamStatus.DONE,
			wrapped: { repo: { url: wrapped.repo.url } }
		});
		expect(sources[0]?.close).toHaveBeenCalled();
	});

	it('T-RW-WEB-012 fails with the code of a failed event and closes the stream', () => {
		const { result } = mount();
		const failure = { code: ErrorCode.REPO_NOT_FOUND, message: 'gone' };
		emit(JobEventType.FAILED, JSON.stringify({ seq: 2, type: 'failed', failure }));
		expect(result.current).toEqual({
			status: JobStreamStatus.FAILED,
			code: ErrorCode.REPO_NOT_FOUND
		});
		expect(sources[0]?.close).toHaveBeenCalled();
	});

	it('T-RW-WEB-013 closes the stream when the component unmounts', () => {
		const { unmount } = mount();
		unmount();
		expect(sources[0]?.close).toHaveBeenCalled();
	});

	it('T-RW-WEB-014 fails with client.invalidResponse when an event body is not JSON', () => {
		const { result } = mount();
		emit(JobEventType.RESULT, 'not json');
		expect(result.current).toEqual({
			status: JobStreamStatus.FAILED,
			code: ErrorCode.CLIENT_INVALID_RESPONSE
		});
	});

	it('T-RW-WEB-053 fails with client.cancelled for a cancelled event and rejects a failed event without a failure', () => {
		const { result } = mount();
		emit(JobEventType.CANCELLED, JSON.stringify({ seq: 2, type: 'cancelled' }));
		expect(result.current).toEqual({
			status: JobStreamStatus.FAILED,
			code: ErrorCode.CLIENT_CANCELLED
		});

		const second = mount();
		act(() => sources[1]?.emit(JobEventType.FAILED, JSON.stringify({ seq: 2, type: 'failed' })));
		expect(second.result.current).toEqual({
			status: JobStreamStatus.FAILED,
			code: ErrorCode.CLIENT_INVALID_RESPONSE
		});
	});

	it('T-RW-WEB-054 fails with client.network and closes when the connection is closed for good', () => {
		const { result } = mount();
		act(() => sources[0]?.emit('error', ''));
		expect(result.current).toEqual({ status: JobStreamStatus.CONNECTING });

		act(() => {
			if (sources[0]) sources[0].readyState = sources[0].CLOSED;
			sources[0]?.emit('error', '');
		});
		expect(result.current).toEqual({
			status: JobStreamStatus.FAILED,
			code: ErrorCode.CLIENT_NETWORK
		});
		expect(sources[0]?.close).toHaveBeenCalled();
	});

	it('T-RW-WEB-226 never lowers the counter within a stage and restarts it on a new stage', () => {
		const { result } = mount();
		const progress = (stage: string, count: number) =>
			emit(JobEventType.PROGRESS, JSON.stringify({ seq: 1, type: 'progress', stage, count }));
		progress('commits', 5000);
		progress('commits', 336);
		expect(result.current).toMatchObject({ stage: JobStage.COMMITS, current: 5000 });
		progress('pull_requests', 3);
		expect(result.current).toMatchObject({ stage: JobStage.PULL_REQUESTS, current: 3 });
	});
});
