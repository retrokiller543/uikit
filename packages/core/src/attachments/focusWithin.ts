import type { Attachment } from '../attachment.js';

export type FocusWithinChange = {
	within: boolean;
	element: HTMLElement;
	relatedTarget: EventTarget | null;
	event: FocusEvent;
};

export type FocusWithinOptions = {
	onChange?: (change: FocusWithinChange) => void;
	onEnter?: (change: FocusWithinChange) => void;
	onLeave?: (change: FocusWithinChange) => void;
	disabled?: boolean;
};

export function focusWithin(options: FocusWithinOptions): Attachment<HTMLElement> {
	return (element) => {
		if (options.disabled) return;

		let within = element.contains(document.activeElement);

		const notify = (nextWithin: boolean, event: FocusEvent) => {
			if (nextWithin === within) return;

			within = nextWithin;
			const change: FocusWithinChange = {
				within,
				element,
				relatedTarget: event.relatedTarget,
				event
			};

			options.onChange?.(change);

			if (within) options.onEnter?.(change);
			else options.onLeave?.(change);
		};
		const handleFocusIn = (event: FocusEvent) => notify(true, event);
		const handleFocusOut = (event: FocusEvent) => {
			if (event.relatedTarget instanceof Node && element.contains(event.relatedTarget)) return;

			notify(false, event);
		};

		element.addEventListener('focusin', handleFocusIn);
		element.addEventListener('focusout', handleFocusOut);

		return () => {
			element.removeEventListener('focusin', handleFocusIn);
			element.removeEventListener('focusout', handleFocusOut);
		};
	};
}
