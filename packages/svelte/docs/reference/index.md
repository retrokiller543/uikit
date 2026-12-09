# Reference: @tosic/uikit-svelte

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte`.

## API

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

### DataDrivenAuthoring<Source extends object, Templates extends object = object>

Data owns collection structure; optional snippets customize its presentation.

```ts
type DataDrivenAuthoring<Source extends object, Templates extends object = object> = Source &
	Templates & {
		children?: never;
	};
```
