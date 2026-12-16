import {
	createVirtualizer as createTanStackVirtualizer,
	defaultRangeExtractor
} from '@tanstack/svelte-virtual';
import { CollectionError, type CollectionKey } from '@tosic/uikit-core/collection';
import { tick } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { writable } from 'svelte/store';
import type { DataViewLayout } from '../components/data-view/types.js';
import type {
	DataViewVirtualizer,
	DataViewVirtualizerBinding,
	VirtualRows
} from '../components/data-view/virtual-types.js';
import { createWindow, emptyVirtualWindow, finiteGap, pinIndex } from './window.js';

/** Options of {@link createVirtualizer}. */
export type VirtualizerOptions = {
	/**
	 * The expected height in pixels of a row that has not been measured yet: an item in a list, a
	 * whole row of items in a grid, where `index` counts rows.
	 */
	estimateSize: (index: number, layout: DataViewLayout) => number;
	/**
	 * How many rows to render beyond each edge of the visible range. Whatever it is, the rows next to
	 * the one holding focus are rendered, so Tab and Shift+Tab reach every item.
	 * @default 1
	 */
	overscan?: number;
	/**
	 * The size of the list assumed until it is mounted. With it the server renders the first range;
	 * without it the server renders every item and virtualization starts after mount.
	 */
	initialRect?: { width: number; height: number };
	/**
	 * The scroll position in pixels a view starts at, unless its list is already scrolled.
	 * @default 0
	 */
	initialOffset?: number | (() => number);
	/**
	 * A view virtualizes when it holds more loaded items than this. A non-negative integer.
	 * @default 200
	 */
	threshold?: number;
};

/** The store TanStack's Svelte adapter returns. */
type TanStackVirtualizer = ReturnType<typeof createTanStackVirtualizer<HTMLElement, HTMLElement>>;

/** The virtualizer held by that store. */
type TanStackInstance = Parameters<Parameters<TanStackVirtualizer['subscribe']>[0]>[0];

/**
 * Connects one TanStack virtualizer to one rendered list or grid.
 *
 * Rows are measured here rather than with TanStack's `measureElement`, which can only let go of an
 * element that left the document. A grid keeps its items mounted when its column count changes, so
 * an item can move to another row and must be measured for that one while it stays. A row is as tall
 * as the tallest of its items.
 *
 * The gap is read again whenever TanStack reports a change, such as a scroll, as well as on every
 * update and resize: a theme can change it without resizing anything, which no observer reports.
 */
class VirtualizerBinding implements DataViewVirtualizerBinding {
	readonly #store = writable(emptyVirtualWindow);
	readonly #attachments = new Map<number, Attachment<HTMLElement>>();
	readonly #indexes = new WeakMap<Element, number>();
	readonly #rowElements = new Map<number, Set<HTMLElement>>();
	readonly #remeasuring = new Set<number>();
	readonly #observer: ResizeObserver | undefined;
	readonly #unsubscribe: () => void;
	readonly #release: () => void;
	#instance!: TanStackInstance;
	#rendered: ReturnType<TanStackInstance['getVirtualItems']> | undefined;
	#rows: VirtualRows;
	#getItemKey: (index: number) => CollectionKey;
	#element: HTMLElement | null = null;
	#gap = 0;
	#mounting = false;
	#destroyed = false;

	readonly window = { subscribe: this.#store.subscribe };

	constructor(
		layout: DataViewLayout,
		rows: VirtualRows,
		options: VirtualizerOptions,
		release: () => void
	) {
		this.#rows = rows;
		this.#getItemKey = (index) => rows.keys[index];
		this.#release = release;
		this.#unsubscribe = createTanStackVirtualizer<HTMLElement, HTMLElement>({
			...this.#rowOptions(),
			getScrollElement: () => this.#element,
			estimateSize: (index) => options.estimateSize(index, layout),
			overscan: options.overscan,
			initialRect: options.initialRect,
			initialOffset: options.initialOffset
		}).subscribe((instance) => {
			this.#instance = instance;

			if (this.#gapChanged()) this.#configure();
			else this.#publish();
		});
		this.#instance.shouldAdjustScrollPositionOnItemSizeChange = (item) =>
			this.#shouldKeepPosition(item);
		this.#observer =
			typeof ResizeObserver === 'undefined'
				? undefined
				: new ResizeObserver((entries) => {
						for (const { target } of entries) this.#resized(target as HTMLElement);
					});
	}

	readonly root: Attachment<HTMLElement> = (element) => {
		if (this.#destroyed) return;

		if (element.scrollTop > 0) {
			this.#instance.scrollOffset = element.scrollTop;
		}

		this.#element = element;
		this.#configure();
		this.#observer?.observe(element);
		this.#restorePosition(element);

		return () => {
			this.#observer?.unobserve(element);

			if (this.#element !== element || this.#destroyed) return;

			this.#element = null;
			this.#configure();
		};
	};

	measure(index: number): Attachment<HTMLElement> {
		const existing = this.#attachments.get(index);

		if (existing) return existing;

		const attachment: Attachment<HTMLElement> = (element) => {
			if (this.#destroyed) return;

			const stopObserving = this.#observeNextFrame(element);
			const row = this.#rowElements.get(index) ?? new Set<HTMLElement>();

			row.add(element);
			this.#rowElements.set(index, row);
			this.#indexes.set(element, index);
			this.#mounting = true;

			try {
				this.#resized(element);
			} finally {
				this.#mounting = false;
			}

			return () => {
				stopObserving();
				this.#indexes.delete(element);
				row.delete(element);

				if (row.size > 0) {
					this.#measureRowNextFrame(index);

					return;
				}

				if (this.#rowElements.get(index) !== row) return;

				this.#rowElements.delete(index);

				if (this.#attachments.get(index) === attachment) {
					this.#attachments.delete(index);
				}
			};
		};

		this.#attachments.set(index, attachment);

		return attachment;
	}

	update(rows: VirtualRows): void {
		if (this.#destroyed) return;

		if (rows.keys !== this.#rows.keys) {
			this.#getItemKey = (index) => rows.keys[index];
		}

		this.#rows = rows;
		this.#configure();
	}

	destroy(): void {
		if (this.#destroyed) return;

		this.#destroyed = true;
		this.#element = null;
		this.#observer?.disconnect();
		this.#unsubscribe();
		this.#attachments.clear();
		this.#rowElements.clear();
		this.#release();
	}

	/** The TanStack options that follow from the rows and the gap. */
	#rowOptions() {
		const { keys, pinnedIndex } = this.#rows;

		return {
			count: keys.length,
			getItemKey: this.#getItemKey,
			gap: this.#gap,
			rangeExtractor: (range: Parameters<typeof defaultRangeExtractor>[0]) =>
				pinIndex(defaultRangeExtractor(range), pinnedIndex, keys.length)
		};
	}

	/** Reads the gap and passes the current rows on, which also publishes the window. */
	#configure(): void {
		if (this.#element) {
			this.#gap = this.#readGap(this.#element);
		}

		this.#instance.setOptions(this.#rowOptions());
	}

	/**
	 * Scrolls to the starting position once the spacers are rendered. Before that the list is too
	 * short, so the browser cut short what TanStack wrote when it got the element.
	 */
	#restorePosition(element: HTMLElement): void {
		const offset = this.#instance.scrollOffset ?? 0;

		if (element.scrollTop === offset) return;

		void tick().then(() => {
			if (this.#element === element) element.scrollTop = offset;
		});
	}

	#readGap(element: HTMLElement): number {
		return finiteGap(Number.parseFloat(getComputedStyle(element).rowGap));
	}

	/** Whether the rendered list's gap differs from the one the rows are laid out with. */
	#gapChanged(): boolean {
		return this.#element !== null && this.#readGap(this.#element) !== this.#gap;
	}

	/** Publishes the window, unless TanStack reports a change that leaves every row in place. */
	#publish(): void {
		const items = this.#instance.getVirtualItems();

		if (items === this.#rendered) return;

		this.#rendered = items;
		this.#store.set(
			createWindow(
				items.map(({ index, start, end, size }) => ({
					key: this.#getItemKey(index),
					index,
					start,
					end,
					size
				})),
				this.#instance.getTotalSize(),
				this.#rows.keys.length,
				this.#gap
			)
		);
	}

	/**
	 * Handles a new size of the list or of an item of a row, which is as tall as its tallest item. A
	 * row without a height is hidden with the list, so its last size is kept.
	 */
	#resized(element: HTMLElement): void {
		const index = this.#indexes.get(element);

		if (element === this.#element) {
			if (this.#gapChanged()) this.#configure();

			return;
		}

		if (index !== undefined) this.#measureRow(index);
	}

	/** Records the height of a row's tallest item, unless no item of it has a height. */
	#measureRow(index: number): void {
		const size = Math.max(
			0,
			...[...(this.#rowElements.get(index) ?? [])].map((item) => item.offsetHeight)
		);

		if (size > 0) this.#instance.resizeItem(index, size);
	}

	/**
	 * Measures a row again on the next frame, after an item left it: the tallest item may be gone
	 * while the others keep their size, so no observer reports. Waiting lets a row that scrolls away
	 * item by item leave entirely, so its size is not taken from the items that were left last.
	 */
	#measureRowNextFrame(index: number): void {
		if (this.#remeasuring.has(index)) return;

		this.#remeasuring.add(index);
		requestAnimationFrame(() => {
			this.#remeasuring.delete(index);

			if (!this.#destroyed && this.#rowElements.has(index)) this.#measureRow(index);
		});
	}

	/**
	 * Whether the scroll position moves along with a row's size change, so what is in view stays put.
	 * A row that just mounted counts from its start, because until then its whole height was assumed;
	 * one that changes while mounted only when it is entirely above the view, and not while scrolling
	 * back, when the correction would be felt as a jump.
	 */
	#shouldKeepPosition(item: { start: number; end: number }): boolean {
		const { scrollDirection, scrollOffset } = this.#instance;
		const offset = scrollOffset ?? 0;

		return this.#mounting
			? item.start < offset
			: item.end <= offset && scrollDirection !== 'backward';
	}

	/**
	 * Observes a row from the next frame on. Rows can mount while size changes are being delivered,
	 * and observing one at that moment makes the browser report a ResizeObserver loop error.
	 */
	#observeNextFrame(element: HTMLElement): () => void {
		const frame = requestAnimationFrame(() => {
			if (!this.#destroyed) this.#observer?.observe(element);
		});

		return () => {
			cancelAnimationFrame(frame);
			this.#observer?.unobserve(element);
		};
	}
}

/**
 * Creates a virtualizer for a DataView, backed by TanStack Virtual. One virtualizer serves one view
 * at a time, in both of its layouts.
 *
 * Needs the package `@tanstack/svelte-virtual` (version 3), an optional peer dependency: install it in
 * the app. Only `@tosic/uikit-svelte/virtual` uses it.
 *
 * @param options - The size estimate, and when and how much to virtualize.
 * @returns The virtualizer to pass to the view.
 * @throws CollectionError `invalid-threshold` when `threshold` is not a non-negative integer.
 *
 * @example
 * const virtualizer = createVirtualizer({
 * 	estimateSize: (index, layout) => (layout === 'grid' ? 240 : 64)
 * });
 */
export function createVirtualizer(options: VirtualizerOptions): DataViewVirtualizer {
	const threshold = options.threshold ?? 200;
	let bound = false;

	if (!Number.isSafeInteger(threshold) || threshold < 0) {
		throw new CollectionError(
			'invalid-threshold',
			`The virtualizer threshold must be a non-negative integer, not ${threshold}.`
		);
	}

	return {
		threshold,
		hasInitialRange: (options.initialRect?.height ?? 0) > 0,
		bind(layout, rows) {
			if (bound) {
				throw new CollectionError(
					'virtualizer-bound',
					'The virtualizer is already bound to a view. Create one virtualizer per view.'
				);
			}

			const binding = new VirtualizerBinding(layout, rows, options, () => (bound = false));

			bound = true;

			return binding;
		}
	};
}
