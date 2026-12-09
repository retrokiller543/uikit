import type { Attachment } from '../attachment.js';

/** Payload delivered when focus enters or leaves the attached element's subtree. */
export type FocusWithinChange = {
	/** True when focus moved into the element or one of its descendants, false when it left. */
	within: boolean;
	/** The element `focusWithin` is attached to. */
	element: HTMLElement;
	/** The element gaining focus (on leave) or losing it (on enter), or null when unknown, e.g. the window lost focus. */
	relatedTarget: EventTarget | null;
	/** The underlying `focusin` or `focusout` event. */
	event: FocusEvent;
};

/** Options for {@link focusWithin}. */
export type FocusWithinOptions = {
	/** Called on every transition, in both directions, before `onEnter` or `onLeave`. */
	onChange?: (change: FocusWithinChange) => void;
	/** Called when focus moves from outside the subtree to inside it. */
	onEnter?: (change: FocusWithinChange) => void;
	/** Called when focus leaves the subtree entirely. Moving focus between descendants does not fire it. */
	onLeave?: (change: FocusWithinChange) => void;
	/** Skips the attachment when true. Read when the element mounts. @default false */
	disabled?: boolean;
};

/**
 * Reports when keyboard focus enters or leaves the element's subtree, like CSS `:focus-within`.
 *
 * Callbacks fire only on transitions, so moving focus between descendants is silent. The initial
 * state is taken from `document.activeElement` at mount and is not reported. Listeners are
 * removed on cleanup; no final callback is made.
 *
 * @example
 * <div {@attach focusWithin({ onChange: ({ within }) => (open = within) })}>...</div>
 */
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
