import type { Snippet } from 'svelte';
export type { CollectionItemState, SelectableItemState } from '@tosic/uikit-core/markup';

/** Data owns collection structure; optional snippets customize its presentation. */
export type DataDrivenAuthoring<Source extends object, Templates extends object = object> = Source &
	Templates & {
		/** Not available: the data source owns the structure. */
		children?: never;
	};

/** Children own collection structure; data sources and their renderers are unavailable. */
export type ComposedAuthoring<Forbidden extends object, Extras extends object = object> = {
	children: Snippet;
} & {
	[K in keyof Forbidden]?: never;
} & Extras;

/**
 * Standard mutually exclusive authoring modes for collection-backed UI components.
 * Optional members in `Templates` provide both basic and custom-templated data modes.
 */
export type CollectionAuthoring<
	Source extends object,
	Templates extends object = object,
	ComposedExtras extends object = object
> = DataDrivenAuthoring<Source, Templates> | ComposedAuthoring<Source & Templates, ComposedExtras>;
