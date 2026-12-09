# Reference: @tosic/uikit-svelte

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte`.

## API

### DataDrivenAuthoring<Source extends object, Templates extends object = object>

Data owns collection structure; optional snippets customize its presentation.

```ts
type DataDrivenAuthoring<Source extends object, Templates extends object = object> = Source &
	Templates & {
		children?: never;
	};
```

### ComposedAuthoring<Forbidden extends object, Extras extends object = object>

Children own collection structure; data sources and their renderers are unavailable.

```ts
type ComposedAuthoring<Forbidden extends object, Extras extends object = object> = {
	children: Snippet;
} & {
	[K in keyof Forbidden]?: never;
} & Extras;
```

### CollectionAuthoring<Source extends object, Templates extends object = object, ComposedExtras extends object = object>

Standard mutually exclusive authoring modes for collection-backed UI components.
Optional members in `Templates` provide both basic and custom-templated data modes.

```ts
type CollectionAuthoring<
	Source extends object,
	Templates extends object = object,
	ComposedExtras extends object = object
> = DataDrivenAuthoring<Source, Templates> | ComposedAuthoring<Source & Templates, ComposedExtras>;
```

### CollectionItemState

State a collection item snippet receives about the item it renders.

| Member     | Type      | Default | Description                                                   |
| ---------- | --------- | ------- | ------------------------------------------------------------- |
| `active`   | `boolean` |         | True when this is the collection's active (highlighted) item. |
| `disabled` | `boolean` |         | True when the item cannot be activated or selected.           |

### SelectableItemState

State for items of a selectable collection: the collection state plus whether the item is selected.

| Member     | Type      | Default | Description                                                   |
| ---------- | --------- | ------- | ------------------------------------------------------------- |
| `active`   | `boolean` |         | True when this is the collection's active (highlighted) item. |
| `disabled` | `boolean` |         | True when the item cannot be activated or selected.           |
| `selected` | `boolean` |         | True when the item is part of the current selection.          |

### SnippetOrLabel

A prop that takes either a plain string label or a snippet for custom content.

```ts
type SnippetOrLabel = Snippet | string;
```
