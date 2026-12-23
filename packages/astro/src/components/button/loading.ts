import type { Attachment } from '@tosic/uikit-core';

/**
 * Ignores activation of a button while it has `data-loading`: the click does nothing, reaches no
 * listener added for the bubble phase and submits no form. The attribute is read on each click, so
 * a script can switch it on and off.
 */
export const ignoreClicksWhileLoading: Attachment<HTMLButtonElement> = (button) => {
	const ignore = (event: Event) => {
		if (!button.hasAttribute('data-loading')) return;

		event.preventDefault();
		event.stopImmediatePropagation();
	};

	button.addEventListener('click', ignore, { capture: true });

	return () => button.removeEventListener('click', ignore, { capture: true });
};
