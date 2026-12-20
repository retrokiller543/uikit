import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { FeedbackAnnouncement, FeedbackVariant } from '../../utils/feedback.js';

/** Where a {@link Toaster} sits in the viewport. The sides are logical, so they follow right-to-left. */
export type ToastPosition =
	'top-start' | 'top-center' | 'top-end' | 'bottom-start' | 'bottom-center' | 'bottom-end';

/** How a {@link Toaster} arranges its toasts: piled up, or one after another. */
export type ToastLayout = 'stack' | 'list';

/** Visual treatment of a toast, exposed as `data-variant`. It never decides announcement. */
export type ToastVariant = FeedbackVariant;

/** How assistive technology announces a toast: politely or at once. */
export type ToastAnnouncement = Exclude<FeedbackAnnouncement, 'none'>;

/** Why a toast closed. */
export type ToastDismissReason =
	'timeout' | 'close' | 'action' | 'cancel' | 'swipe' | 'escape' | 'api';

/** A button of a toast. The toast closes after `onclick` unless it calls `preventDefault()`. */
export type ToastButton = {
	/** Visible text and accessible name of the button. */
	label: string;
	/**
	 * Runs on click. Call `event.preventDefault()` to keep the toast open. An action that restarts its
	 * own toast, such as a Retry that calls `promise()` with the same `id`, must do so: the click
	 * otherwise closes the toast and the new outcome is not shown.
	 */
	onclick?: (event: MouseEvent) => void;
};

/** What `ondismiss` receives. */
export type ToastDismissEvent = {
	/** The toast that closed. */
	readonly toast: Toast;
	/** What closed it. */
	readonly reason: ToastDismissReason;
};

/** What a toast's `content` and the Toaster's `item` snippet receive. */
export type ToastItemState = {
	/** The toast to render. */
	toast: Toast;
	/** Closes the toast with the reason `'close'`. */
	dismiss: () => void;
};

/** Options of a toast; every one is optional. */
export type ToastOptions = {
	/**
	 * Identity of the toast. Reusing the id of an open toast updates it and restarts its timer. The new
	 * options are merged over the open toast, so pass `undefined` for one it should lose, such as
	 * `action` or `content`. Generated when left out.
	 */
	id?: string | number;
	/** Short text announced and shown first. */
	title?: string;
	/** Longer text shown below the title. */
	description?: string;
	/** Visual treatment, exposed as `data-variant`. @default 'neutral' */
	variant?: ToastVariant;
	/** Shows the loading state. A loading toast never closes on its own. @default false */
	loading?: boolean;
	/** Leading icon. Kept decorative unless it adds information. Wins over the Toaster's `icon` snippet. */
	icon?: Snippet;
	/**
	 * Replaces the visible title and description; the icon and the buttons stay. Wins over the
	 * Toaster's `item` snippet. Give a `title` as well: it is what gets announced.
	 */
	content?: Snippet<[ToastItemState]>;
	/** Main button. A toast with an action stays open until dismissed, unless it has an explicit `duration`. */
	action?: ToastButton;
	/** Secondary button that dismisses the toast with the reason `'cancel'`. */
	cancel?: ToastButton;
	/** Milliseconds before the toast closes; `Infinity` keeps it open. Defaults to the Toaster's `duration`. */
	duration?: number;
	/** Turns the close button, swiping and Escape on or off. @default true */
	dismissible?: boolean;
	/** How the title and description are announced. @default 'polite' */
	announcement?: ToastAnnouncement;
	/** Your own data, kept on the toast and passed to the snippets. */
	data?: unknown;
	/** Runs once when the toast starts closing. */
	ondismiss?: (event: ToastDismissEvent) => void;
};

/** An open or closing toast as the store lists it. */
export type Toast = Omit<ToastOptions, 'id'> & {
	/** Identity of the toast, as given or generated. */
	readonly id: string | number;
	/** Unique to this appearance: a reused id gets a new key once the old toast has closed. */
	readonly key: number;
	/** `'open'` until it starts closing. */
	readonly state: 'open' | 'closing';
};

/** What a toast of a settled {@link ToasterStore.promise} shows: text, or a function that makes the options from the result. */
export type ToastPromiseMessage<Value> =
	string | ToastOptions | ((value: Value) => string | ToastOptions | undefined) | undefined;

/** The texts of a promise toast. An outcome without text dismisses the toast; an empty string is no text. */
export type ToastPromiseOptions<Result = unknown> = Omit<ToastOptions, 'title' | 'loading'> & {
	/** Shown while the promise is pending. */
	loading?: string | ToastOptions;
	/** Shown when the promise resolves. */
	success?: ToastPromiseMessage<Result>;
	/** Shown when the promise rejects. */
	error?: ToastPromiseMessage<unknown>;
};

/** The store a {@link Toaster} shows. `toast` is one, and `createToaster()` makes more. Every call that opens a toast returns its id, except `promise`, which returns the promise. */
export interface ToasterStore {
	/** Opens a neutral toast. */
	(title: string, options?: ToastOptions): string | number;
	/** Opens a toast with the variant `'success'`. */
	success(title: string, options?: ToastOptions): string | number;
	/** Opens a toast with the variant `'info'`. */
	info(title: string, options?: ToastOptions): string | number;
	/** Opens a toast with the variant `'warning'`. */
	warning(title: string, options?: ToastOptions): string | number;
	/** Opens a toast with the variant `'danger'`. */
	error(title: string, options?: ToastOptions): string | number;
	/** Opens a loading toast, which stays until it is updated or dismissed. */
	loading(title: string, options?: ToastOptions): string | number;
	/** Opens a toast whose content comes from `content`. */
	custom(content: Snippet<[ToastItemState]>, options?: ToastOptions): string | number;
	/** Changes an open toast and restarts its timer. Does nothing for an unknown or closing id. */
	update(id: string | number, options: ToastOptions): void;
	/** Closes the toast with this id with the reason `'api'`, or every toast when left out. */
	dismiss(id?: string | number): void;
	/**
	 * Follows a promise with one toast: loading, then success or error. Returns a promise that
	 * settles with the same result or the same reason. An outcome without text, or with an empty
	 * string, dismisses the toast; a text callback that throws does too, and the error goes to
	 * `reportError`. Pass `id` to know which toast it is. When several calls share an `id`, the
	 * latest one owns the toast and the older ones no longer change it. A call that reuses an open
	 * toast first drops what the earlier `promise` call set on it, except what was changed since.
	 *
	 * You may ignore the returned promise when the toast shows the failure. A failure it does not
	 * show reaches `unhandledrejection` unless you handle the returned promise: there is no `error`
	 * text, the toast was closed, the text callback threw, or a newer call owns the toast. On the
	 * server, where nothing is shown, a failure counts as handled when `error` was given.
	 */
	promise<Result>(
		promise: Promise<Result> | (() => Promise<Result>),
		options: ToastPromiseOptions<Result>
	): Promise<Result>;
	/** The open and closing toasts, oldest first. Reactive. */
	readonly toasts: readonly Toast[];
}

/** Every text a {@link Toaster} shows or announces. */
export interface ToastLabels {
	/** Name of the viewport region. @default 'Notifications' */
	viewport: string;
	/** Accessible name of the close button. @default 'Close' */
	close: string;
	/** Announced and shown for a loading toast without a title. @default 'Loading' */
	loading: string;
}

/**
 * Props of {@link Toaster}. Other attributes, `class` included, go to the root element. The root
 * moves into the topmost open modal dialog and back, so they apply there as well. `data-position` and
 * `data-layout` sit on the root.
 */
export type ToasterProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
	/** The store to show. Make more with `createToaster()` for a second place on screen. @default toast */
	toaster?: ToasterStore;
	/** Where the toasts sit. @default 'bottom-end' */
	position?: ToastPosition;
	/**
	 * `'stack'` piles them up with the newest in front, and spreads them out while one is hovered,
	 * swiped or has focus. `'list'` shows them one after another, the newest nearest the edge.
	 * @default 'stack'
	 */
	layout?: ToastLayout;
	/** How many toasts show; older ones wait hidden with their timers paused. At least 1. @default 3 */
	limit?: number;
	/** Milliseconds before a toast closes; `Infinity` keeps it open. @default 4000 */
	duration?: number;
	/** Key that focuses the newest toast, also from inputs. `null` turns it off. @default 'F8' */
	hotkey?: string | null;
	/** Shows a close button in each dismissible toast. @default true */
	closeButton?: boolean;
	/** Texts to use in place of the English defaults; leave out the ones to keep. */
	labels?: Partial<ToastLabels>;
	/** Renders in place of a toast's title and description; the icon and the buttons stay. A toast's own `content` wins. */
	item?: Snippet<[ToastItemState]>;
	/** Renders the leading icon of toasts that have none of their own. Gets the toast. */
	icon?: Snippet<[Toast]>;
};
