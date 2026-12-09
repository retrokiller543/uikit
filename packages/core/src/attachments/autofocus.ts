import type { Attachment } from '../attachment.js';

/** Options for {@link autofocus}. */
export type AutofocusOptions = {
	/** Selects text after focusing inputs or textareas. @default false */
	select?: boolean;
	/** Prevents focus from scrolling the element into view. @default true */
	preventScroll?: boolean;
	/** Delay before focusing. Zero defers to a microtask. @default 0 */
	delay?: number;
	/** Skips the attachment entirely when true: nothing is focused and no timer is scheduled. Read when the element mounts, so changing it later has no effect on an already attached element. */
	disabled?: boolean;
};

/**
 * Focuses the element it is attached to shortly after it mounts.
 *
 * Focus is deferred (a microtask, or `delay` milliseconds) and skipped if the element was
 * detached or the attachment cleaned up in the meantime. Cleanup cancels a pending focus; it does
 * not restore previous focus. The element must be focusable (a native control or one with
 * `tabindex`).
 *
 * @example
 * <input {@attach autofocus({ select: true })} />
 */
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
