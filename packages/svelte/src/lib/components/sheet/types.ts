import type { Snippet } from 'svelte';
import type {
	DialogBehaviorProps,
	DialogContentProps,
	DialogNativeProps
} from '../dialog/types.js';
import type { SnippetOrLabel } from '../../utils/index.js';

/** The edge a sheet is attached to. `start` and `end` follow the writing direction. */
export type SheetSide = 'start' | 'end' | 'top' | 'bottom';

/** Preset panel extent across the sheet's side, exposed as `data-size`. */
export type SheetSize = 'small' | 'medium' | 'large' | 'full';

/** Props of {@link Sheet}. */
export type SheetProps = DialogNativeProps &
	Omit<DialogBehaviorProps, 'closeOnOutside'> & {
		/** Requests a close when the backdrop is clicked. @default true */
		closeOnOutside?: boolean;
		/** Required visible heading, rendered in an `<h2>`; it names the sheet. */
		title: SnippetOrLabel;
		/** Supporting text in a `<p>`; it describes the sheet through `aria-describedby`. */
		description?: SnippetOrLabel;
		/** Main content, the scrolling region of the sheet. */
		body: Snippet<[DialogContentProps]>;
		/** Actions, rendered after the body. */
		footer?: Snippet<[DialogContentProps]>;
		/** The edge the sheet slides in from, exposed as `data-side`. @default 'end' */
		side?: SheetSide;
		/**
		 * Preset panel extent, exposed as `data-size`: the width of a `start` or `end` sheet, the height
		 * of a `top` or `bottom` one. `full` fills the viewport.
		 * @default 'medium'
		 */
		size?: SheetSize;
	};
