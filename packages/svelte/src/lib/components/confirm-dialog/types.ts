import type { Snippet } from 'svelte';
import type { DialogBehaviorProps, DialogNativeProps, DialogSize } from '../dialog/types.js';
import type { SnippetOrLabel } from '../../utils/index.js';

/** The control that gets focus when a ConfirmDialog opens. */
export type ConfirmDialogInitialFocus = 'cancel' | 'confirm';

/** Props of {@link ConfirmDialog}. */
export type ConfirmDialogProps = DialogNativeProps &
	Omit<DialogBehaviorProps, 'closeOnOutside'> & {
		/** Not available: a confirmation is never dismissed by a backdrop click. */
		closeOnOutside?: never;
		/** Required visible heading; it names the dialog. */
		title: SnippetOrLabel;
		/** Required consequence of the decision; it describes the dialog through `aria-describedby`. */
		description: SnippetOrLabel;
		/** Optional detail between the description and the actions. */
		children?: Snippet;
		/** Text of the confirm button. */
		confirmLabel: SnippetOrLabel;
		/** Text of the cancel button. */
		cancelLabel: SnippetOrLabel;
		/**
		 * Which button gets focus on open; changing it takes effect the next time the dialog opens. An
		 * element with `autofocus` inside `children` comes first in tree order and wins. @default 'cancel'
		 */
		initialFocus?: ConfirmDialogInitialFocus;
		/**
		 * Called when `onconfirm` throws or rejects. Without it the error is rethrown from the click
		 * handler, which makes it an unhandled promise rejection. Render the message in `children` as
		 * a live region (`role="alert"`) from here so the failure is announced.
		 */
		onerror?: (error: unknown) => void;
		/** Preset panel width, exposed as `data-size`. @default 'small' */
		size?: DialogSize;
	} & (ConfirmDialogFormProps | ConfirmDialogHandlerProps);

/** Form mode: the confirm button submits a `<form method="dialog">`. */
export type ConfirmDialogFormProps = {
	/** Not available together with `form`: the form's own submit closes the dialog. */
	onconfirm?: never;
	/**
	 * The id of a `<form method="dialog">` in `children`. The confirm button then submits that
	 * form: the browser validates it and closes the dialog with the return value `confirm`.
	 * Not usable when the ConfirmDialog is rendered inside another `<form>`.
	 */
	form: string;
};

/** Handler mode: `onconfirm` decides when the dialog closes. */
export type ConfirmDialogHandlerProps = {
	/**
	 * Called when the confirm button is clicked. The dialog closes with the return value
	 * `confirm` when it returns, or when the promise it returns resolves. While a promise is
	 * pending the dialog stays open and busy; if it rejects, the dialog stays open and
	 * `onerror` is called.
	 */
	onconfirm?: () => void | Promise<void>;
	/** Not available together with `onconfirm`: use `form` or `onconfirm`, not both. */
	form?: undefined;
};
