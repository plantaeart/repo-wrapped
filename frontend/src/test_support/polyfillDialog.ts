/** jsdom has no `showModal` or `close` on `dialog`: this follows the platform (open attribute, first focusable, close event). */
export function polyfillDialog(): void {
	const proto = HTMLDialogElement.prototype;
	proto.showModal = function showModal(this: HTMLDialogElement) {
		this.setAttribute('open', '');
		this.querySelector<HTMLElement>('button, input, [tabindex]')?.focus();
	};
	proto.close = function close(this: HTMLDialogElement) {
		this.removeAttribute('open');
		this.dispatchEvent(new Event('close'));
	};
}
