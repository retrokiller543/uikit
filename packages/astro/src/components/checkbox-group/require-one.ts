import type { Attachment } from '@tosic/uikit-core';

/**
 * Requires at least one checkbox of a CheckboxGroup: every box is `required` while none is checked,
 * after each change and after a reset of the form the group belongs to. A reset fires no change
 * event and restores the boxes only after its listeners have run, so they are read a task later.
 */
export const requireOne: Attachment<HTMLFieldSetElement> = (group) => {
	let timer: ReturnType<typeof setTimeout> | undefined;

	const sync = () => {
		const boxes = [...group.querySelectorAll<HTMLInputElement>('[data-ui-checkbox-group-input]')];
		const required = !boxes.some((box) => box.checked);

		for (const box of boxes) box.required = required;
	};
	const reset = (event: Event) => {
		if (event.target !== group.form) return;

		clearTimeout(timer);
		timer = setTimeout(sync);
	};

	group.addEventListener('change', sync);
	document.addEventListener('reset', reset);
	sync();

	return () => {
		group.removeEventListener('change', sync);
		document.removeEventListener('reset', reset);
		clearTimeout(timer);
	};
};
