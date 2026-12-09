import type { Attachment } from 'svelte/attachments';

/**
 * Keeps a radio card's `selected` in step with the browser, which changes a radio without a `change`
 * event on it: choosing another radio of the same name and form unchecks it, and a form reset
 * restores it.
 */
export function syncRadioSelection(
	setSelected: (selected: boolean) => void
): Attachment<HTMLInputElement> {
	return (element) => {
		const root = element.getRootNode();
		const listener = (event: Event) => {
			const target = event.target;

			if (
				target instanceof HTMLInputElement &&
				target !== element &&
				target.type === 'radio' &&
				target.name !== '' &&
				target.name === element.name &&
				target.form === element.form
			) {
				setSelected(element.checked);
			}
		};

		// The reset's default action runs after its listeners, so read the radio on a later task.
		const reset = () => setTimeout(() => setSelected(element.checked));
		const form = element.form;

		root.addEventListener('change', listener, true);
		form?.addEventListener('reset', reset);

		return () => {
			root.removeEventListener('change', listener, true);
			form?.removeEventListener('reset', reset);
		};
	};
}
