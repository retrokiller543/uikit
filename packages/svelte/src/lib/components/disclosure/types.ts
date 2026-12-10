import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { DisclosureTriggerProps as TriggerAria } from './disclosure-model.svelte.js';

/** What opened or closed a {@link Disclosure}. */
export type DisclosureOpenChangeSource = 'trigger';

/** The change `onopenchange` reports. */
export interface DisclosureOpenChange {
	/** The open state after the change. */
	open: boolean;
	/** What caused the change. */
	source: DisclosureOpenChangeSource;
	/** The trigger element the click came from. */
	trigger: HTMLElement;
}

/** How closed content is kept: rendered and hidden, or not rendered at all. */
export type DisclosureMount = 'always' | 'open';

/** The attributes `state.props` carries: the trigger's ARIA plus the part marker and state a theme styles. */
export type DisclosureTriggerAttributes = TriggerAria & {
	/** Marks the trigger as the disclosure's `trigger` part. Present, with an empty value. */
	'data-ui-disclosure-trigger': '';
	/** `'open'` or `'closed'`, as on the root. */
	'data-state': 'open' | 'closed';
};

/** What the `trigger` snippet receives. */
export interface DisclosureTriggerState {
	/** Spread onto the one real `<button>`: its id, `type`, `disabled`, `aria-expanded` and `aria-controls` (omitted while `mount="open"` keeps the content out of the DOM), and the `data-ui-disclosure-trigger` and `data-state` attributes. */
	props: DisclosureTriggerAttributes;
	/** Whether the content is shown. */
	readonly open: boolean;
	/** Whether the trigger is disabled. */
	readonly disabled: boolean;
	/**
	 * Flips the state for the click event. Does nothing when a handler already called
	 * `event.preventDefault()`, so the consumer's own `onclick` can cancel the toggle.
	 */
	toggle(event: MouseEvent): void;
}

/** Native `<div>` attributes, minus those the disclosure owns. They go to the root. */
type NativeRootProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

/** Props every {@link Disclosure} takes, however its open state is kept. */
type DisclosureBaseProps = NativeRootProps & {
	/** Renders the one real `<button>`. Spread `state.props` on it and call `state.toggle` from its `onclick`. */
	trigger: Snippet<[DisclosureTriggerState]>;
	/** The content region's contents. */
	children: Snippet;
	/**
	 * Prevents the trigger from changing the state.
	 * @default false
	 */
	disabled?: boolean;
	/**
	 * `'always'` keeps the content rendered, hidden, so its state survives a close. `'open'` renders it only
	 * while shown, so it starts afresh each time.
	 * @default 'always'
	 */
	mount?: DisclosureMount;
	/** Called after the trigger changes the open state; not called when the parent changes it. */
	onopenchange?: (change: DisclosureOpenChange) => void;
};

/** {@link Disclosure} props with a bindable `open`. */
export type DisclosureControlledProps = DisclosureBaseProps & {
	/** Bindable open state. Mutually exclusive with `defaultOpen`. */
	open?: boolean;
	/** Not available when `open` is bound. */
	defaultOpen?: never;
};

/** {@link Disclosure} props with an initial `defaultOpen`. */
export type DisclosureDefaultProps = DisclosureBaseProps & {
	/** Not available when `defaultOpen` sets the initial state. */
	open?: never;
	/**
	 * Initial state when `open` is not bound.
	 * @default false
	 */
	defaultOpen?: boolean;
};

/** Props of {@link Disclosure}: bind `open` or set `defaultOpen`, not both. */
export type DisclosureProps = DisclosureControlledProps | DisclosureDefaultProps;
