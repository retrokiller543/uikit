import type { Attachment } from 'svelte/attachments';

const SELECT_EVENT = 'uikit-option-card-select';

/**
 * Tells the other radios of the same name and form that this one was checked from code: the browser
 * unchecks them without a `change` event.
 */
export function announceSelection(element: HTMLInputElement): void {
	element.dispatchEvent(new Event(SELECT_EVENT, { bubbles: true }));
}

/**
 * Keeps an option card's `selected` in step with the browser, which changes an input without a
 * `change` event on it: choosing or announcing another radio of the same name and form unchecks it,
 * and a form reset restores it.
 */
export function syncSelection(
	setSelected: (selected: boolean) => void
): Attachment<HTMLInputElement> {
	return (element) => {
		const root = element.getRootNode();
		let timer: ReturnType<typeof setTimeout> | undefined;
		const sibling = (event: Event) => {
			const target = event.target;

			if (
				element.type === 'radio' &&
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

		// The reset's default action runs after its listeners, so read the input on a later task.
		// Reset bubbles, so a root listener follows a changing `form`.
		const reset = (event: Event) => {
			if (event.target === element.form) {
				clearTimeout(timer);
				timer = setTimeout(() => setSelected(element.checked));
			}
		};

		root.addEventListener('change', sibling, true);
		root.addEventListener(SELECT_EVENT, sibling, true);
		root.addEventListener('reset', reset, true);

		return () => {
			clearTimeout(timer);
			root.removeEventListener('change', sibling, true);
			root.removeEventListener(SELECT_EVENT, sibling, true);
			root.removeEventListener('reset', reset, true);
		};
	};
}
