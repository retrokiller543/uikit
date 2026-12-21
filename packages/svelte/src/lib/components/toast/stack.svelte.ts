import { observeResize } from '@tosic/uikit-core/attachments';
import type { Attachment } from 'svelte/attachments';
import { SvelteMap } from 'svelte/reactivity';
import type { Toast } from './types.js';

/** Where a toast sits among the shown ones, for the structural CSS to place it. */
export type ToastPlace = {
	/** How many shown toasts are in front of it; the newest has none. */
	readonly index: number;
	/** Block size of the toasts in front of it together, in pixels and without gaps. */
	readonly offset: number;
	/** Block size of the newest shown toast, in pixels. */
	readonly front: number;
	/** Whether the pile it is in is spread out. */
	readonly expanded: boolean;
};

/** Measures the toasts of one Toaster and places the shown ones. */
export type ToastStack = {
	/** Goes on the element of the toast with this key, and follows its size. */
	measure(key: number): Attachment<HTMLElement>;
	/** The place of a shown toast, and nothing for one that is hidden or closing. */
	place(key: number): ToastPlace | undefined;
};

/**
 * Places the toasts `shown` returns, oldest first. Only they count: a toast that closes or that the
 * limit hides leaves no hole, and the others close up at once.
 */
export function createStack(shown: () => readonly Toast[], expanded: () => boolean): ToastStack {
	const sizes = new SvelteMap<number, number>();
	const sizeOf = (key: number) => sizes.get(key) ?? 0;

	const places = $derived.by(() => {
		const newestFirst = [...shown()].reverse();
		const front = newestFirst[0] ? sizeOf(newestFirst[0].key) : 0;
		const result = new Map<number, ToastPlace>();
		let offset = 0;

		for (const [index, { key }] of newestFirst.entries()) {
			result.set(key, { index, offset, front, expanded: expanded() });
			offset += sizeOf(key);
		}

		return result;
	});

	return {
		measure: (key) => (element) => {
			const stop = observeResize(({ blockSize }) => sizes.set(key, blockSize), {
				box: 'border-box'
			})(element);

			return () => {
				stop?.();
				sizes.delete(key);
			};
		},
		place: (key) => places.get(key)
	};
}
