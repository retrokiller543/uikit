import type { Attachment } from '@tosic/uikit-core';

/**
 * Puts a checkbox rendered with `data-indeterminate` in the native mixed state, once: the marker is
 * removed, so that attaching again cannot bring back a state the user has cleared. A box the user
 * changed before this ran, so that `checked` differs from `defaultChecked`, keeps their choice.
 */
export const applyIndeterminate: Attachment<HTMLInputElement> = (input) => {
	const mixed = input.hasAttribute('data-indeterminate') && input.checked === input.defaultChecked;

	input.removeAttribute('data-indeterminate');

	if (mixed) input.indeterminate = true;
};
