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
		/** Which button gets focus on open. @default 'cancel' */
		initialFocus?: ConfirmDialogInitialFocus;
		/**
		 * Called when the confirm button is clicked. The dialog closes with the return value `confirm`
		 * when it returns, or when the promise it returns resolves. While a promise is pending the
		 * dialog stays open and busy; if it rejects, the dialog stays open and `onerror` is called.
		 */
		onconfirm?: () => void | Promise<void>;
		/**
		 * Called when `onconfirm` throws or rejects. Without it the error is rethrown from the click
		 * handler, which makes it an unhandled error.
		 */
		onerror?: (error: unknown) => void;
		/**
		 * The id of a `<form method="dialog">` in `children`. The confirm button then submits that
		 * form: the browser validates it and closes the dialog with the return value `confirm`, and
		 * `onconfirm` is not called.
		 */
		form?: string;
		/** Preset panel width, exposed as `data-size`. @default 'small' */
		size?: DialogSize;
	};
