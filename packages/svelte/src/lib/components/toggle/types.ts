import type { Snippet } from 'svelte';
import type { HTMLButtonAttributes } from 'svelte/elements';

/** The native interaction that changed a {@link Toggle}. */
export type ToggleChangeSource = 'pointer' | 'keyboard';

/** What a {@link Toggle}'s `children` snippet receives. */
export type ToggleState = {
	/** Whether the button is currently pressed. */
	readonly pressed: boolean;
	/** Whether native button interaction is disabled. */
	readonly disabled: boolean;
};

/** What `onpressedchange` receives after an uncancelled activation. */
export type ToggleChange = {
	/** The next pressed state. */
	pressed: boolean;
	/** The native interaction that changed the state. */
	source: ToggleChangeSource;
	/** The toggle's `<button>`. */
	button: HTMLButtonElement;
	/** The click event that pointer or keyboard activation produced. */
	originalEvent: MouseEvent;
};

/** Props shared by both ways of setting the initial state of a {@link Toggle}. */
type ToggleBaseProps = Omit<
	HTMLButtonAttributes,
	'aria-pressed' | 'children' | 'onclick' | 'type'
> & {
	/** The button's contents, given the current pressed and disabled state. */
	children: Snippet<[ToggleState]>;
	/** Called after an uncancelled activation changes the pressed state. */
	onpressedchange?: (change: ToggleChange) => void;
	/** Runs before the pressed state changes. Calling `preventDefault()` cancels the change. */
	onclick?: HTMLButtonAttributes['onclick'];
};

/** {@link Toggle} props with a bindable `pressed`. */
export type ToggleControlledProps = ToggleBaseProps & {
	/** Bindable pressed state. @default false */
	pressed?: boolean;
	/** Not available when `pressed` is bound. */
	defaultPressed?: never;
};

/** {@link Toggle} props that only set the initial state. */
export type ToggleDefaultProps = ToggleBaseProps & {
	/** Not available when `defaultPressed` sets the initial state. */
	pressed?: never;
	/** Initial pressed state when `pressed` is not bound. @default false */
	defaultPressed?: boolean;
};

/** Props of {@link Toggle}: bind `pressed`, or set `defaultPressed`, not both. */
export type ToggleProps = ToggleControlledProps | ToggleDefaultProps;
