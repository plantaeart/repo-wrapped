import { vi } from 'vitest';

const CLOSED_STATE = 2;

/** Just enough of EventSource for the hook: listeners by event name, `emit` to push an event, a `close` spy. */
export class FakeEventSource {
	readonly url: string;
	readonly CLOSED = CLOSED_STATE;
	readyState = 0;
	readonly close = vi.fn();
	private readonly listeners = new Map<string, (event: Event) => void>();

	constructor(url: string) {
		this.url = url;
	}

	addEventListener(type: string, listener: (event: Event) => void): void {
		this.listeners.set(type, listener);
	}

	emit(type: string, data: string): void {
		this.listeners.get(type)?.(new MessageEvent(type, { data }));
	}
}
