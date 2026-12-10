import type { Attachment } from '../attachment.js';

/** Options for {@link fileDrop}. */
export type FileDropOptions = {
	/** Called with the files dropped on the element, in the order the browser lists them. */
	onDrop: (files: File[], event: DragEvent) => void;
	/** Called when a file drag enters the element (true) and when it leaves or drops (false). */
	onDragging?: (dragging: boolean) => void;
	/** Ignores drags and leaves the browser's default drop handling alone when true. @default false */
	disabled?: boolean;
};

function carriesFiles(event: DragEvent): boolean {
	return Array.from(event.dataTransfer?.types ?? []).includes('Files');
}

/**
 * Makes the element a drop target for files.
 *
 * Only drags whose types include `Files` count: text and link drags pass through untouched, and
 * `preventDefault` is called only for file drags, so the browser does not open a dropped file.
 * Entering and leaving child elements fire their own events, so a depth counter keeps
 * `onDragging(true)` steady until the drag leaves the element. Listeners are removed on cleanup.
 *
 * @example
 * <div {@attach fileDrop({ onDrop: (files) => upload(files), onDragging: (on) => (over = on) })}>...</div>
 */
export function fileDrop(options: FileDropOptions): Attachment<HTMLElement> {
	return (element) => {
		if (options.disabled) return;

		let depth = 0;
		const enter = (event: DragEvent) => {
			if (!carriesFiles(event)) return;
			event.preventDefault();
			depth += 1;
			if (depth === 1) options.onDragging?.(true);
		};
		const over = (event: DragEvent) => {
			if (!carriesFiles(event)) return;
			event.preventDefault();
			if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
		};
		const leave = (event: DragEvent) => {
			if (!carriesFiles(event) || depth === 0) return;
			depth -= 1;
			if (depth === 0) options.onDragging?.(false);
		};
		const drop = (event: DragEvent) => {
			if (!carriesFiles(event)) return;
			event.preventDefault();
			if (depth > 0) options.onDragging?.(false);
			depth = 0;
			options.onDrop(Array.from(event.dataTransfer?.files ?? []), event);
		};

		element.addEventListener('dragenter', enter);
		element.addEventListener('dragover', over);
		element.addEventListener('dragleave', leave);
		element.addEventListener('drop', drop);

		return () => {
			element.removeEventListener('dragenter', enter);
			element.removeEventListener('dragover', over);
			element.removeEventListener('dragleave', leave);
			element.removeEventListener('drop', drop);
		};
	};
}
