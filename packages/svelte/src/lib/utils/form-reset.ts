import type { Attachment } from 'svelte/attachments';

/**
 * Calls `restore` once the form of the attached control has been reset. A native reset fires no
 * input or change event, and its default action runs after the `reset` listeners, so `restore`
 * runs on a later task, when the browser has restored the control. The listener sits on the root
 * node in the capture phase and resolves `element.form` per event, so it follows a changed `form`
 * attribute. Internal: not part of the public API.
 */
export function onFormReset<Control extends HTMLInputElement | HTMLSelectElement>(
	restore: (element: Control) => void
): Attachment<Control> {
	return (element) => {
		const root = element.getRootNode();
		let timer: ReturnType<typeof setTimeout> | undefined;
		const reset = (event: Event) => {
			if (event.target !== element.form) return;
			clearTimeout(timer);
			timer = setTimeout(() => restore(element));
		};

		root.addEventListener('reset', reset, true);

		return () => {
			clearTimeout(timer);
			root.removeEventListener('reset', reset, true);
		};
	};
}
