import type { CollectionEntry, CollectionKey } from '@tosic/uikit-core/collection';
import { untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { columnsOf, itemsOfRows, rowsOf } from './grid-rows.js';
import type { DataViewLayout } from './types.js';
import type {
	DataViewVirtualizer,
	DataViewVirtualizerBinding,
	VirtualRows,
	VirtualWindow
} from './virtual-types.js';

/** What a {@link DataViewVirtual} reads from its DataView, each read again on every use. */
type DataViewVirtualOptions = {
	virtualizer: () => DataViewVirtualizer | undefined;
	entries: () => readonly CollectionEntry<unknown>[];
	layout: () => DataViewLayout;
	/** Whether the view is reorderable, which needs every item rendered. */
	reorderable: () => boolean;
	/** Reads the props that can change the list's columns or gap without resizing it. */
	styling: () => unknown;
};

/** The spacers to render around and between the items. */
type DataViewSpacers = {
	/** Size of the spacer before the items, or `undefined` when no rows are omitted there. */
	before: number | undefined;
	between: number;
	/** Index of the item that the `between` spacer goes in front of. */
	betweenBefore: number | undefined;
	/** Size of the spacer after the items, or `undefined` when no rows are omitted there. */
	after: number | undefined;
};

const noSpacers: DataViewSpacers = {
	before: undefined,
	between: 0,
	betweenBefore: undefined,
	after: undefined
};

/**
 * Virtual rendering of a DataView's items: which of them to render, and the spacers for the rest.
 * The items stay direct children of the list, so the rows of a grid are only index maths, and items
 * keep their element when the columns change. Without a virtualizer, at or below its threshold and
 * while reordering is on, every item is rendered.
 *
 * A published window can be rendered once more after the items changed and before the binding knows,
 * so its rows are found by key. The column count needs no such care: whatever sets it updates or
 * replaces the binding at once, so the window always has rows of that many items.
 */
export class DataViewVirtual {
	readonly #options: DataViewVirtualOptions;
	#binding = $state.raw<DataViewVirtualizerBinding>();
	#window = $state.raw<VirtualWindow>();
	#columns = $state(1);
	#focusedKey = $state.raw<CollectionKey>();
	#mounted = $state(false);
	#list: HTMLElement | undefined;
	readonly #keys = new WeakMap<Element, CollectionKey>();

	readonly #virtualizer = $derived.by(() => {
		const virtualizer = this.#options.virtualizer();

		return virtualizer &&
			!this.#options.reorderable() &&
			this.#options.entries().length > virtualizer.threshold
			? virtualizer
			: undefined;
	});

	readonly #layout = $derived.by(() => this.#options.layout());

	readonly #all = $derived.by(() => this.#options.entries().map((_, index) => index));

	readonly #positions = $derived.by(
		() => new Map(this.#options.entries().map((entry, index) => [entry.key, index]))
	);

	readonly #itemKeys = $derived.by(() => this.#options.entries().map((entry) => entry.key));

	readonly #rowKeys = $derived.by(() => rowsOf(this.#itemKeys, this.#columns, undefined).keys);

	readonly #rows = $derived.by((): VirtualRows => {
		const focused =
			this.#focusedKey === undefined ? undefined : this.#positions.get(this.#focusedKey);

		return { ...rowsOf(this.#itemKeys, this.#columns, focused), keys: this.#rowKeys };
	});

	/**
	 * Whether the view is virtual. A mounted list is marked before its virtualizer is bound, so a
	 * theme's height for a virtual list applies before the first range is computed.
	 */
	readonly active = $derived.by(
		() => this.#virtualizer !== undefined && (this.#window !== undefined || this.#mounted)
	);

	/**
	 * The indexes of the items to render, in order. A mounted view that has just passed the threshold
	 * has no range until its list is bound, and renders only the items it already shows: those keep
	 * their state, and the others may never be needed.
	 */
	readonly indexes = $derived.by((): readonly number[] => {
		if (!this.active) return this.#all;

		if (!this.#window) return this.#shown();

		const starts = this.#window.items.flatMap((row) => this.#positions.get(row.key) ?? []);

		return itemsOfRows(starts, this.#columns, this.#all);
	});

	/**
	 * The spacers of the rendered range. A list without a height has no range either, so the space of
	 * all its rows is kept, which gives it one.
	 */
	readonly spacers = $derived.by((): DataViewSpacers => {
		if (!this.active || !this.#window) return noSpacers;

		const { items, hasBefore, hasAfter, before, between, betweenAfter, after, totalSize } =
			this.#window;
		const next = betweenAfter >= 0 ? items[betweenAfter + 1] : undefined;
		const unrendered = totalSize > 0 ? totalSize : undefined;

		return {
			before: hasBefore ? before : undefined,
			between,
			betweenBefore: next && this.#positions.get(next.key),
			after: items.length === 0 ? unrendered : hasAfter ? after : undefined
		};
	});

	constructor(options: DataViewVirtualOptions) {
		this.#options = options;

		this.#publishInitialRange();

		$effect(() => {
			this.#mounted = true;
		});

		$effect.pre(() => {
			const rows = this.#rows;

			if (this.#focusedKey !== undefined && rows.pinnedIndex === undefined) {
				this.#focusedKey = undefined;
			}

			untrack(() => this.#binding?.update(rows));
		});

		$effect(() => {
			if (!this.#binding) return;

			this.#options.styling();
			untrack(() => this.#readLayout());
		});
	}

	/**
	 * Attach to the list element: binds the virtualizer, again for another one or another layout. It
	 * binds only once the view is mounted and so marked: an unmarked list without the theme's height is
	 * as tall as all its items, which would put every one of them in view and have it measured.
	 * Without a virtualizer it drops the range, which may be an initial one that was never bound.
	 */
	readonly list: Attachment<HTMLElement> = (element) => {
		const virtualizer = this.#virtualizer;
		const layout = virtualizer ? this.#layout : undefined;

		this.#list = element;

		if (!virtualizer) this.#window = undefined;

		if (!virtualizer || !layout || !this.#mounted) return;

		return untrack(() => {
			this.#readStart(layout, element);

			return this.#bind(virtualizer, layout, element);
		});
	};

	/** What to attach to an item to measure its row, which is as tall as its tallest item. */
	measure(index: number): Attachment<HTMLElement> | undefined {
		return this.active ? this.#binding?.measure(Math.floor(index / this.#columns)) : undefined;
	}

	/**
	 * Attach to an item: tells its element apart by key, whatever the key's type. Focus that came
	 * into the item before this ran is picked up here.
	 */
	readonly key =
		(key: CollectionKey): Attachment<HTMLElement> =>
		(element) => {
			this.#keys.set(element, key);

			if (element.contains(focusedElement(element) ?? null)) this.#followFocus(element);
		};

	/**
	 * Renders the range a virtualizer knows without a browser, on the server and while hydrating. The
	 * virtualizer is let go at once, so a render on the server leaves nothing bound.
	 */
	#publishInitialRange(): void {
		const virtualizer = this.#virtualizer;

		if (!virtualizer?.hasInitialRange) return;

		const binding = virtualizer.bind(this.#layout, this.#rows);

		this.#follow(binding)();
		binding.destroy();
	}

	/** Reads the columns and the focused item that the first rows are made from. */
	#readStart(layout: DataViewLayout, element: HTMLElement): void {
		this.#columns = layout === 'grid' ? (columnsOf(element) ?? this.#columns) : 1;
		this.#followFocus(element);
	}

	/** Takes the item that holds the focused element of the document or shadow tree of `element`. */
	#followFocus(element: HTMLElement): void {
		this.#focusedKey = this.#keyOf(focusedElement(element));
	}

	#bind(
		virtualizer: DataViewVirtualizer,
		layout: DataViewLayout,
		element: HTMLElement
	): () => void {
		const followFocus = ({ type, target, relatedTarget }: FocusEvent) => {
			this.#focusedKey = this.#keyOf(
				type === 'focusin' ? target : (relatedTarget ?? focusedElement(element))
			);
		};
		const binding = virtualizer.bind(layout, this.#rows);
		const unfollow = this.#follow(binding);
		const observer = layout === 'grid' ? new ResizeObserver(() => this.#readLayout()) : undefined;

		binding.root(element);

		element.addEventListener('focusin', followFocus);
		element.addEventListener('focusout', followFocus);
		observer?.observe(element);
		this.#binding = binding;

		return () => {
			element.removeEventListener('focusin', followFocus);
			element.removeEventListener('focusout', followFocus);
			observer?.disconnect();
			unfollow();
			binding.destroy();
			this.#binding = undefined;
			this.#window = undefined;
		};
	}

	#follow(binding: DataViewVirtualizerBinding): () => void {
		return binding.window.subscribe((window) => {
			this.#window = window;
		});
	}

	/** Reads the columns of the rendered grid; the update makes the binding read the gap. */
	#readLayout(): void {
		if (this.#list && this.#layout === 'grid') {
			this.#columns = columnsOf(this.#list) ?? this.#columns;
		}

		this.#binding?.update(this.#rows);
	}

	/** The indexes of the items that are in the list now. */
	#shown(): number[] {
		const entries = this.#options.entries();
		const keys = new Set([...(this.#list?.children ?? [])].map((child) => this.#keys.get(child)));

		return this.#all.filter((index) => keys.has(entries[index].key));
	}

	/**
	 * The key of the item that holds a node, as the item was rendered with it: the keys `1` and `'1'`
	 * are told apart, which the text of `data-key` cannot do.
	 */
	#keyOf(target: EventTarget | null | undefined): CollectionKey | undefined {
		const element = this.#itemElementOf(target);
		const key = element ? this.#keys.get(element) : undefined;

		return key !== undefined && this.#positions.has(key) ? key : undefined;
	}

	/** The child of the list that holds a node, or `null` for a node outside the list. */
	#itemElementOf(target: EventTarget | null | undefined): Element | null {
		let element = target instanceof Element ? target : null;

		while (element && element.parentElement !== this.#list) element = element.parentElement;

		return element;
	}
}

/** The focused element of the document or shadow tree an element is in. */
function focusedElement(element: HTMLElement): Element | null | undefined {
	return (element.getRootNode() as Partial<DocumentOrShadowRoot>).activeElement;
}
