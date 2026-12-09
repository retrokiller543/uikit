import type { Snippet } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import type { HTMLAttributes } from 'svelte/elements';
import type { SnippetOrLabel } from '../../utils/index.js';

/** What opened or closed a dialog. `native` is a close the browser started, such as `<form method="dialog">`. */
export type DialogOpenChangeSource = 'trigger' | 'programmatic' | 'escape' | 'outside' | 'native';

/** Preset panel width, exposed as `data-size`. */
export type DialogSize = 'small' | 'medium' | 'large' | 'full';

/** Payload of `onopenchange`. */
export interface DialogOpenChangeEvent {
	/** The new state. */
	readonly open: boolean;
	/** What caused the change. */
	readonly source: DialogOpenChangeSource;
	/** The native dialog element. */
	readonly dialog: HTMLDialogElement;
}

/** Payload of `onclose`, sent once after the native dialog has closed. */
export interface DialogCloseEvent {
	/** What caused the close. */
	readonly source: DialogOpenChangeSource;
	/** The native `returnValue`: what was passed to `close`, or a submitting button's `value`. */
	readonly returnValue: string;
	/** The native dialog element. */
	readonly dialog: HTMLDialogElement;
}

/** Payload of `onrequestclose`, sent before Escape, an outside click or `requestClose` closes the dialog. */
export interface DialogCloseRequestEvent {
	/** What asked for the close. */
	readonly source: 'programmatic' | 'escape' | 'outside';
	/** The value the close would carry as `returnValue`. */
	readonly returnValue: string;
	/** The native dialog element. */
	readonly dialog: HTMLDialogElement;
	/** True once `preventDefault` was called. */
	readonly defaultPrevented: boolean;
	/** Keeps the dialog open. */
	preventDefault(): void;
}

/** What the `trigger` snippet receives. */
export interface DialogTriggerProps {
	/**
	 * Attach to the one real button that opens the dialog with `{@attach attachment}`. It sets
	 * `aria-haspopup`, `aria-expanded` and `aria-controls`, gives the button an id when it has none,
	 * toggles the dialog on click, and returns focus to the button on close unless `restoreFocus` is
	 * false.
	 */
	attachment: Attachment<HTMLElement>;
	/** Whether the dialog is open. */
	readonly open: boolean;
}

/** What the `body` and `footer` snippets receive. */
export interface DialogContentProps {
	/** Closes immediately with an optional `returnValue`; `onrequestclose` cannot veto it. */
	close(returnValue?: string): void;
	/** Asks to close with an optional `returnValue`; `onrequestclose` can veto it. */
	requestClose(returnValue?: string): void;
}

/** Native dialog attributes a Dialog forwards to its `<dialog>`; `class` goes there too. */
export type DialogNativeProps = Omit<
	HTMLAttributes<HTMLDialogElement>,
	| 'children'
	| 'id'
	| 'title'
	| 'open'
	| 'role'
	| 'tabindex'
	| 'closedby'
	| 'onclose'
	| 'oncancel'
	| 'onclick'
	| 'onkeydown'
	| 'aria-label'
	| 'aria-labelledby'
	| 'aria-describedby'
>;

/** Behaviour shared by Dialog and the components built on it. */
export type DialogBehaviorProps = {
	/** The dialog's id. Generated when omitted; related ids derive from it. */
	id?: string;
	/**
	 * Renders the control that opens the dialog, before the `<dialog>` element. Apply
	 * `{@attach attachment}` to a real button.
	 */
	trigger?: Snippet<[DialogTriggerProps]>;
	/** Bindable open state. Set it to open or close the dialog from outside. @default false */
	open?: boolean;
	/** Lets Escape close the dialog. When false, Escape is ignored. @default true */
	closeOnEscape?: boolean;
	/** Requests a close when the backdrop is clicked. @default false */
	closeOnOutside?: boolean;
	/**
	 * Returns focus on close: to the trigger when one opened the dialog, otherwise to the element
	 * that had focus before opening. Focus an `onclose` handler sets is overwritten a tick later. When
	 * false, focus is left to the browser, which returns it to the element focused before opening; use
	 * `onclose` to move it elsewhere. @default true
	 */
	restoreFocus?: boolean;
	/** Locks document scrolling while open; nested dialogs share one lock. @default true */
	preventScroll?: boolean;
	/** Called after the dialog opened, or closed through a source the component saw. */
	onopenchange?: (event: DialogOpenChangeEvent) => void;
	/** Called before an Escape, outside or `requestClose` close; `preventDefault()` keeps it open. */
	onrequestclose?: (event: DialogCloseRequestEvent) => void;
	/** Called once after the dialog closed. */
	onclose?: (event: DialogCloseEvent) => void;
};

/** Props of {@link Dialog}. */
export type DialogProps = DialogNativeProps &
	DialogBehaviorProps & {
		/** Required visible heading, rendered in an `<h2>`; it names the dialog. */
		title: SnippetOrLabel;
		/** Supporting text in a `<p>`; it describes the dialog through `aria-describedby`. */
		description?: SnippetOrLabel;
		/** Main content, the scrolling region of the dialog. */
		body: Snippet<[DialogContentProps]>;
		/** Actions, rendered after the body. */
		footer?: Snippet<[DialogContentProps]>;
		/** Preset panel width, exposed as `data-size`. @default 'medium' */
		size?: DialogSize;
	};
