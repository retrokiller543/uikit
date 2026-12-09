import type { Attachment } from '../attachment.js';

export type AutofocusOptions = {
	/** Selects text after focusing inputs or textareas. @default false */
	select?: boolean;
	/** Prevents focus from scrolling the element into view. @default true */
	preventScroll?: boolean;
	/** Delay before focusing. Zero defers to a microtask. @default 0 */
	delay?: number;
	disabled?: boolean;
};

export function autofocus(options: AutofocusOptions = {}): Attachment<HTMLElement> {
	return (element) => {
		if (options.disabled) return;

		let cancelled = false;
		let timer: ReturnType<typeof setTimeout> | undefined;
		const focus = () => {
			if (cancelled || !element.isConnected) return;

			element.focus({ preventScroll: options.preventScroll ?? true });

			if (
				options.select &&
				(element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement)
			) {
				element.select();
			}
		};
		const delay = Math.max(0, options.delay ?? 0);

		if (delay > 0) timer = setTimeout(focus, delay);
		else queueMicrotask(focus);

		return () => {
			cancelled = true;

			if (timer !== undefined) clearTimeout(timer);
		};
	};
}
