import type { Snippet } from 'svelte';
import type { HTMLAttributes, HTMLImgAttributes } from 'svelte/elements';
import type { DataDrivenAuthoring } from '../../authoring.js';
import type { AccessibleName } from '../../utils/index.js';

/** One slide of a {@link Carousel}: an image. Extra members are kept and reach the snippets and `onchange`. */
export type CarouselItem = {
	/** Identity of the slide: the selection holds it and it keys the rendering. Non-empty and unique. */
	id: string;
	/** Image URL. */
	src: string;
	/** Text alternative of the image. Use an empty string only for a decorative image. */
	alt: string;
	/** Visible caption under the image. */
	caption?: string;
	/** Intrinsic image width, which reserves layout space. */
	width?: number;
	/** Intrinsic image height, which reserves layout space. */
	height?: number;
	/** Responsive image candidates. */
	srcset?: string;
	/** Slot sizes the `srcset` candidates are chosen for. */
	sizes?: string;
	/** Native loading strategy. @default 'eager' for the first slide, 'lazy' for the others */
	loading?: HTMLImgAttributes['loading'];
	/** Native decoding strategy. @default 'async' */
	decoding?: HTMLImgAttributes['decoding'];
};

/** What the `item` snippet receives about the slide it renders. */
export type CarouselItemState<Id extends string = string> = {
	/** Id of the item. */
	id: Id;
	/** Position of the item in `items`. */
	index: number;
	/** Number of items. */
	count: number;
	/** Whether the slide is the selected one. */
	selected: boolean;
};

/** What changed the selection. `scroll` is the user scrolling, `items` a removal of the selected item. */
export type CarouselChangeSource =
	'previous' | 'next' | 'indicator' | 'keyboard' | 'scroll' | 'items';

/** Passed to `onchange` when the selection changes by the user or because `items` changed. */
export interface CarouselChangeEvent<Item extends CarouselItem = CarouselItem> {
	/** Id of the newly selected item. */
	readonly value: Item['id'];
	/** Id of the item selected before, if any. For source `items` it is the removed item. */
	readonly previousValue: Item['id'] | undefined;
	/** Position of the newly selected item. */
	readonly index: number;
	/** What changed the selection. */
	readonly source: CarouselChangeSource;
	/** The browser event behind a user change; absent for source `items`. */
	readonly originalEvent?: Event;
	/** The newly selected item. */
	readonly item: Item;
	/** The item selected before, if any. */
	readonly previousItem: Item | undefined;
}

/** The user-facing strings of a {@link Carousel}. */
export type CarouselLabels = {
	/** Text of the previous button. @default 'Previous slide' */
	previous: string;
	/** Text of the next button. @default 'Next slide' */
	next: string;
	/** Name of the group of indicator buttons. @default 'Choose slide' */
	indicators: string;
	/** Name of a slide and of its indicator, from its zero-based index and the count. @default 'Slide 1 of 3' */
	slide(index: number, count: number): string;
	/** Text of the polite status after the selection changes. @default 'Slide 1 of 3' */
	status(index: number, count: number): string;
};

/** The data a {@link Carousel} renders. */
type CarouselSource<Item extends CarouselItem> = {
	/** The slides, in order. Each id must be non-empty and unique; Carousel throws otherwise. */
	items: readonly Item[];
};

/** How a {@link Carousel} lets a consumer customize its presentation. */
type CarouselTemplates<Item extends CarouselItem> = {
	/** Renders a slide's content in place of the default image and caption. */
	item?: Snippet<[Item, CarouselItemState<Item['id']>]>;
};

/** Props every {@link Carousel} takes, however its selection is held. */
type CarouselBaseProps<Item extends CarouselItem> = Omit<
	HTMLAttributes<HTMLDivElement>,
	'children' | 'onchange' | 'role' | 'aria-roledescription' | 'aria-label' | 'aria-labelledby'
> &
	AccessibleName &
	DataDrivenAuthoring<CarouselSource<Item>, CarouselTemplates<Item>> & {
		/** Lets previous and next wrap at the ends. @default false */
		loop?: boolean;
		/** Shows the previous and next buttons. @default true */
		controls?: boolean;
		/** Shows one indicator button per slide. @default true */
		indicators?: boolean;
		/** The strings the carousel renders; give the ones to change. */
		labels?: Partial<CarouselLabels>;
		/** Called when the selection changes by the user or because `items` changed, not when `value` is set from outside. */
		onchange?: (event: CarouselChangeEvent<NoInfer<Item>>) => void;
	};

/** {@link Carousel} props with a bindable `value`. */
export type CarouselControlledProps<Item extends CarouselItem = CarouselItem> =
	CarouselBaseProps<Item> & {
		/** Bindable id of the selected item. @default the first item */
		value?: NoInfer<Item['id']>;
		/** Not available when `value` is bound. */
		defaultValue?: never;
	};

/** {@link Carousel} props with an initial `defaultValue`. */
export type CarouselDefaultProps<Item extends CarouselItem = CarouselItem> =
	CarouselBaseProps<Item> & {
		/** Not available when `defaultValue` sets the initial selection. */
		value?: never;
		/** Id of the item selected first. @default the first item */
		defaultValue?: NoInfer<Item['id']>;
	};

/**
 * Props of {@link Carousel}: `items` is the data, an accessible name is required, and `value` is
 * bound or `defaultValue` set, not both. `class` and every other attribute go to the root element.
 */
export type CarouselProps<Item extends CarouselItem = CarouselItem> =
	CarouselControlledProps<Item> | CarouselDefaultProps<Item>;
