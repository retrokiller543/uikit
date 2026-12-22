import type { Snippet } from 'svelte';
import type {
	DialogBehaviorProps,
	DialogContentProps,
	DialogNativeProps,
	DialogSize
} from './types.js';
import type { SnippetOrLabel } from '../../utils/index.js';

/** The components that render a DialogBase, which names their `data-ui-<kind>` markup. */
export type DialogKind =
	'dialog' | 'confirm-dialog' | 'sheet' | 'command-palette' | 'app-shell-drawer';

/**
 * Props of DialogBase, the unexported component under Dialog, ConfirmDialog, Sheet, CommandPalette
 * and the AppShell drawer. Not part of the public API: `kind`, `dialogRole` and `label` stay out
 * of the exported types.
 */
export type DialogBaseProps = DialogNativeProps &
	DialogBehaviorProps & {
		/** Prefix of the root and part attributes: `data-ui-<kind>`, `data-ui-<kind>-body`, and so on. */
		kind: DialogKind;
		/** The dialog's ARIA role; `dialog` is the native role and renders no attribute. @default 'dialog' */
		dialogRole?: 'dialog' | 'alertdialog';
		/** The visible heading that names the dialog. Give it or `label`. */
		title?: SnippetOrLabel;
		/** Names a dialog without a visible heading, which then renders no header. */
		label?: string;
		description?: SnippetOrLabel;
		body?: Snippet<[DialogContentProps]>;
		footer?: Snippet<[DialogContentProps]>;
		size?: DialogSize;
		/** The element that opened the dialog from outside; focus returns there, not to the active one. */
		returnFocusTo?: HTMLElement;
	};
