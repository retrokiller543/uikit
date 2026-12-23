import type { Attachment } from '@tosic/uikit-core';

/**
 * Puts a checkbox rendered with `indeterminate` in the native mixed state, once: the attribute is
 * removed, so that attaching again cannot bring back a state the user has cleared.
 */
export const applyIndeterminate: Attachment<HTMLInputElement> = (input) => {
	input.indeterminate = true;
	input.removeAttribute('indeterminate');
};
