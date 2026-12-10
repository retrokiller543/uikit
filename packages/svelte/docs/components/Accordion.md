# Accordion

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/accordion`, `@tosic/uikit-svelte`.

## API

### Accordion

A stack of sections that each show or hide a panel, following the WAI-ARIA accordion pattern.
Give `items` (`{ value, label, content?, disabled?, data? }`) for the complete UI, and optional
`header` and `item` snippets to change what a header button and a panel show. Each header is a
real `<button>` inside a heading of level `headingLevel`; each panel is a `role="region"` named
by its header.

Without `multiple` one section is open at a time, and `value` is its `value` or `undefined`.
Opening another closes it. The open section cannot be closed again unless `collapsible` is set;
until then its header is `aria-disabled`. With `multiple`, any number of sections are open and
`value` is an array. Bind `value` or set the initial `defaultValue`, not both. `onvaluechange`
receives the new and previous value, the section (with its `data`) and whether the pointer or
the keyboard did it. A value that is not in `items` opens nothing.

Every header is a tab stop. Up and Down move focus between headers, wrapping at either end, and
Home and End go to the first and last. Disabled headers are skipped. Panels stay rendered,
hidden, while closed, so state inside them survives.

The component ships no look. A theme styles `[data-ui-accordion]` with `data-multiple` and
`data-disabled`, each `[data-ui-accordion-item]` with `data-state="open" | "closed"` and
`data-disabled`, and the parts `[data-ui-accordion-heading]`, `[data-ui-accordion-trigger]` and
`[data-ui-accordion-content]`.

**Example**

```svelte
<script lang="ts">
	import { Accordion } from '@tosic/uikit-svelte/accordion';

	const sections = [
		{ value: 'shipping', label: 'Shipping', content: 'Ships in two days.' },
		{ value: 'returns', label: 'Returns', content: 'Free within 30 days.' }
	];
</script>

<Accordion items={sections} collapsible defaultValue="shipping" />
```

**Props:** `AccordionProps`

### AccordionProps<Value extends string = string, Data = unknown>

Props of `Accordion`: `multiple` picks one open section or several, `items` is the data, and
`value` is bound or `defaultValue` set, not both.

```ts
type AccordionProps<Value extends string = string, Data = unknown> =
	| AccordionSingleControlledProps<Value, Data>
	| AccordionSingleDefaultProps<Value, Data>
	| AccordionMultipleControlledProps<Value, Data>
	| AccordionMultipleDefaultProps<Value, Data>;
```

### AccordionSingleControlledProps<Value extends string = string, Data = unknown>

`Accordion` props that open one section at a time, with a bindable `value`.

| Member           | Type                                                                          | Default | Description                                                                                                                                    |
| ---------------- | ----------------------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`          | `readonly AccordionItem<Value, Data>[]`                                       |         | The sections, in order. Their `value`s must be non-empty and unique.                                                                           |
| `item?`          | `Snippet<[AccordionItem<NoInfer<Value>, NoInfer<Data>>, AccordionItemState]>` |         | Renders one panel's contents in place of `item.content`.                                                                                       |
| `header?`        | `Snippet<[AccordionItem<NoInfer<Value>, NoInfer<Data>>, AccordionItemState]>` |         | Renders one header button's contents in place of `item.label`. Keep the accessible name constant.                                              |
| `children?`      | `never`                                                                       |         | Not available: the data source owns the structure.                                                                                             |
| `headingLevel?`  | `1 \| 2 \| 3 \| 4 \| 5 \| 6`                                                  | `3`     | The level of the `<h*>` element around each header button, 1 to 6. Pick the level that fits the page outline.                                  |
| `disabled?`      | `boolean`                                                                     | `false` | Disables every header and keeps the open sections.                                                                                             |
| `multiple?`      | `false`                                                                       |         | Opens at most one section.                                                                                                                     |
| `collapsible?`   | `boolean`                                                                     | `false` | Lets the open section be closed again. Off, the open section's header is `aria-disabled` and opening another one is the only way to change it. |
| `value?`         | `NoInfer<Value> \| undefined`                                                 |         | Bindable open section; `undefined` opens none.                                                                                                 |
| `defaultValue?`  | `never`                                                                       |         | Not available when `value` is bound.                                                                                                           |
| `onvaluechange?` | `(change: AccordionSingleChange<NoInfer<Value>, NoInfer<Data>>) => void`      |         | Called after a header changes the open section.                                                                                                |

Also takes every member of `AccordionBaseProps<Value, Data>`.

### NativeRootProps

Native `<div>` attributes, minus those the accordion owns. They go to the root.

Also takes every `HTMLAttributes<HTMLDivElement>` member except `children`.

### AccordionSource<Value extends string, Data>

The data an `Accordion` renders.

| Member  | Type                                    | Default | Description                                                          |
| ------- | --------------------------------------- | ------- | -------------------------------------------------------------------- |
| `items` | `readonly AccordionItem<Value, Data>[]` |         | The sections, in order. Their `value`s must be non-empty and unique. |

### AccordionItem<Value extends string = string, Data = unknown>

One section of an `Accordion`: a header button and the panel it opens.

| Member      | Type      | Default | Description                                                                   |
| ----------- | --------- | ------- | ----------------------------------------------------------------------------- |
| `value`     | `Value`   |         | Stable, non-empty, unique identity; it is what the accordion's `value` holds. |
| `label`     | `string`  |         | Visible text of the header button, used when no `header` snippet is given.    |
| `content?`  | `string`  |         | Text of the panel, used when no `item` snippet is given.                      |
| `disabled?` | `boolean` | `false` | Disables this header alone. A disabled header is skipped by the arrow keys.   |
| `data?`     | `Data`    |         | Consumer data, kept for the snippets and `onvaluechange`.                     |

### AccordionTemplates<Value extends string, Data>

How an `Accordion` lets a consumer customize its sections.

| Member    | Type                                                                          | Default | Description                                                                                       |
| --------- | ----------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------- |
| `item?`   | `Snippet<[AccordionItem<NoInfer<Value>, NoInfer<Data>>, AccordionItemState]>` |         | Renders one panel's contents in place of `item.content`.                                          |
| `header?` | `Snippet<[AccordionItem<NoInfer<Value>, NoInfer<Data>>, AccordionItemState]>` |         | Renders one header button's contents in place of `item.label`. Keep the accessible name constant. |

### AccordionItemState

What the snippets of an `Accordion` receive about the section they render.

| Member     | Type      | Default | Description                                                              |
| ---------- | --------- | ------- | ------------------------------------------------------------------------ |
| `open`     | `boolean` |         | Whether the section's panel is shown.                                    |
| `disabled` | `boolean` |         | Whether the section's header is disabled, by itself or by the accordion. |

### AccordionSingleChange<Value extends string = string, Data = unknown>

The change of a single-selection accordion: the open section is one value or `undefined`.

| Member          | Type                         | Default | Description                                                   |
| --------------- | ---------------------------- | ------- | ------------------------------------------------------------- |
| `value`         | `Value \| undefined`         |         | The open section after the change.                            |
| `previousValue` | `Value \| undefined`         |         | The open section before the change.                           |
| `item`          | `AccordionItem<Value, Data>` |         | The section whose header was activated.                       |
| `source`        | `AccordionChangeSource`      |         | The native interaction that changed the state.                |
| `button`        | `HTMLButtonElement`          |         | The activated header `<button>`.                              |
| `originalEvent` | `MouseEvent`                 |         | The click event that pointer or keyboard activation produced. |

### AccordionChangeSource

The native interaction that changed an `Accordion`.

```ts
type AccordionChangeSource = 'pointer' | 'keyboard';
```

### AccordionBaseProps<Value extends string, Data>

Props every `Accordion` takes, however it selects.

| Member          | Type                                                                          | Default | Description                                                                                                   |
| --------------- | ----------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------- |
| `items`         | `readonly AccordionItem<Value, Data>[]`                                       |         | The sections, in order. Their `value`s must be non-empty and unique.                                          |
| `item?`         | `Snippet<[AccordionItem<NoInfer<Value>, NoInfer<Data>>, AccordionItemState]>` |         | Renders one panel's contents in place of `item.content`.                                                      |
| `header?`       | `Snippet<[AccordionItem<NoInfer<Value>, NoInfer<Data>>, AccordionItemState]>` |         | Renders one header button's contents in place of `item.label`. Keep the accessible name constant.             |
| `children?`     | `never`                                                                       |         | Not available: the data source owns the structure.                                                            |
| `headingLevel?` | `1 \| 2 \| 3 \| 4 \| 5 \| 6`                                                  | `3`     | The level of the `<h*>` element around each header button, 1 to 6. Pick the level that fits the page outline. |
| `disabled?`     | `boolean`                                                                     | `false` | Disables every header and keeps the open sections.                                                            |

Also takes every member of `NativeRootProps`.

### DataDrivenAuthoring<Source extends object, Templates extends object = object>

Data owns collection structure; optional snippets customize its presentation.

```ts
type DataDrivenAuthoring<Source extends object, Templates extends object = object> = Source &
	Templates & {
		children?: never;
	};
```

### AccordionSingleDefaultProps<Value extends string = string, Data = unknown>

`Accordion` props that open one section at a time, with an initial `defaultValue`.

| Member           | Type                                                                          | Default | Description                                                                                                                                    |
| ---------------- | ----------------------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`          | `readonly AccordionItem<Value, Data>[]`                                       |         | The sections, in order. Their `value`s must be non-empty and unique.                                                                           |
| `item?`          | `Snippet<[AccordionItem<NoInfer<Value>, NoInfer<Data>>, AccordionItemState]>` |         | Renders one panel's contents in place of `item.content`.                                                                                       |
| `header?`        | `Snippet<[AccordionItem<NoInfer<Value>, NoInfer<Data>>, AccordionItemState]>` |         | Renders one header button's contents in place of `item.label`. Keep the accessible name constant.                                              |
| `children?`      | `never`                                                                       |         | Not available: the data source owns the structure.                                                                                             |
| `headingLevel?`  | `1 \| 2 \| 3 \| 4 \| 5 \| 6`                                                  | `3`     | The level of the `<h*>` element around each header button, 1 to 6. Pick the level that fits the page outline.                                  |
| `disabled?`      | `boolean`                                                                     | `false` | Disables every header and keeps the open sections.                                                                                             |
| `multiple?`      | `false`                                                                       |         | Opens at most one section.                                                                                                                     |
| `collapsible?`   | `boolean`                                                                     | `false` | Lets the open section be closed again. Off, the open section's header is `aria-disabled` and opening another one is the only way to change it. |
| `value?`         | `never`                                                                       |         | Not available when `defaultValue` sets the initial section.                                                                                    |
| `defaultValue?`  | `NoInfer<Value>`                                                              |         | Initial open section when `value` is not bound.                                                                                                |
| `onvaluechange?` | `(change: AccordionSingleChange<NoInfer<Value>, NoInfer<Data>>) => void`      |         | Called after a header changes the open section.                                                                                                |

Also takes every member of `AccordionBaseProps<Value, Data>`.

### AccordionMultipleControlledProps<Value extends string = string, Data = unknown>

`Accordion` props that open any number of sections, with a bindable `value`.

| Member           | Type                                                                          | Default | Description                                                                                                   |
| ---------------- | ----------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------- |
| `items`          | `readonly AccordionItem<Value, Data>[]`                                       |         | The sections, in order. Their `value`s must be non-empty and unique.                                          |
| `item?`          | `Snippet<[AccordionItem<NoInfer<Value>, NoInfer<Data>>, AccordionItemState]>` |         | Renders one panel's contents in place of `item.content`.                                                      |
| `header?`        | `Snippet<[AccordionItem<NoInfer<Value>, NoInfer<Data>>, AccordionItemState]>` |         | Renders one header button's contents in place of `item.label`. Keep the accessible name constant.             |
| `children?`      | `never`                                                                       |         | Not available: the data source owns the structure.                                                            |
| `headingLevel?`  | `1 \| 2 \| 3 \| 4 \| 5 \| 6`                                                  | `3`     | The level of the `<h*>` element around each header button, 1 to 6. Pick the level that fits the page outline. |
| `disabled?`      | `boolean`                                                                     | `false` | Disables every header and keeps the open sections.                                                            |
| `multiple`       | `true`                                                                        |         | Opens any number of sections.                                                                                 |
| `collapsible?`   | `never`                                                                       |         | Only a single-selection accordion has a `collapsible` setting: here every section can close.                  |
| `value?`         | `readonly NoInfer<Value>[]`                                                   |         | Bindable open sections.                                                                                       |
| `defaultValue?`  | `never`                                                                       |         | Not available when `value` is bound.                                                                          |
| `onvaluechange?` | `(change: AccordionMultipleChange<NoInfer<Value>, NoInfer<Data>>) => void`    |         | Called after a header changes the open sections.                                                              |

Also takes every member of `AccordionBaseProps<Value, Data>`.

### AccordionMultipleChange<Value extends string = string, Data = unknown>

The change of a multiple-selection accordion: the open sections are a list of values.

| Member          | Type                         | Default | Description                                                   |
| --------------- | ---------------------------- | ------- | ------------------------------------------------------------- |
| `value`         | `readonly Value[]`           |         | The open sections after the change.                           |
| `previousValue` | `readonly Value[]`           |         | The open sections before the change.                          |
| `item`          | `AccordionItem<Value, Data>` |         | The section whose header was activated.                       |
| `source`        | `AccordionChangeSource`      |         | The native interaction that changed the state.                |
| `button`        | `HTMLButtonElement`          |         | The activated header `<button>`.                              |
| `originalEvent` | `MouseEvent`                 |         | The click event that pointer or keyboard activation produced. |

### AccordionMultipleDefaultProps<Value extends string = string, Data = unknown>

`Accordion` props that open any number of sections, with an initial `defaultValue`.

| Member           | Type                                                                          | Default | Description                                                                                                   |
| ---------------- | ----------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------- |
| `items`          | `readonly AccordionItem<Value, Data>[]`                                       |         | The sections, in order. Their `value`s must be non-empty and unique.                                          |
| `item?`          | `Snippet<[AccordionItem<NoInfer<Value>, NoInfer<Data>>, AccordionItemState]>` |         | Renders one panel's contents in place of `item.content`.                                                      |
| `header?`        | `Snippet<[AccordionItem<NoInfer<Value>, NoInfer<Data>>, AccordionItemState]>` |         | Renders one header button's contents in place of `item.label`. Keep the accessible name constant.             |
| `children?`      | `never`                                                                       |         | Not available: the data source owns the structure.                                                            |
| `headingLevel?`  | `1 \| 2 \| 3 \| 4 \| 5 \| 6`                                                  | `3`     | The level of the `<h*>` element around each header button, 1 to 6. Pick the level that fits the page outline. |
| `disabled?`      | `boolean`                                                                     | `false` | Disables every header and keeps the open sections.                                                            |
| `multiple`       | `true`                                                                        |         | Opens any number of sections.                                                                                 |
| `collapsible?`   | `never`                                                                       |         | Only a single-selection accordion has a `collapsible` setting: here every section can close.                  |
| `value?`         | `never`                                                                       |         | Not available when `defaultValue` sets the initial sections.                                                  |
| `defaultValue?`  | `readonly NoInfer<Value>[]`                                                   | `[]`    | Initial open sections when `value` is not bound.                                                              |
| `onvaluechange?` | `(change: AccordionMultipleChange<NoInfer<Value>, NoInfer<Data>>) => void`    |         | Called after a header changes the open sections.                                                              |

Also takes every member of `AccordionBaseProps<Value, Data>`.

## Examples

### Single

```svelte
<script lang="ts">
	import { Accordion } from '@tosic/uikit-svelte/accordion';

	const sections = [
		{ value: 'shipping', label: 'Shipping', content: 'Orders ship within two working days.' },
		{ value: 'returns', label: 'Returns', content: 'Return anything within 30 days.' },
		{ value: 'warranty', label: 'Warranty', content: 'Two years, parts and labour.' },
		{ value: 'gift', label: 'Gift cards', content: 'Not available yet.', disabled: true }
	];
</script>

<Accordion items={sections} defaultValue="shipping" />
```

### Collapsible

```svelte
<script lang="ts">
	import { Accordion } from '@tosic/uikit-svelte/accordion';

	const sections = [
		{ value: 'shipping', label: 'Shipping', content: 'Orders ship within two working days.' },
		{ value: 'returns', label: 'Returns', content: 'Return anything within 30 days.' },
		{ value: 'warranty', label: 'Warranty', content: 'Two years, parts and labour.' },
		{ value: 'gift', label: 'Gift cards', content: 'Not available yet.', disabled: true }
	];
	let value = $state<string | undefined>('shipping');
</script>

<div class="column">
	<Accordion items={sections} collapsible bind:value />
	<p>value: {value ?? 'none'}</p>
</div>
```

### Multiple

```svelte
<script lang="ts">
	import { Accordion } from '@tosic/uikit-svelte/accordion';

	const sections = [
		{ value: 'shipping', label: 'Shipping', content: 'Orders ship within two working days.' },
		{ value: 'returns', label: 'Returns', content: 'Return anything within 30 days.' },
		{ value: 'warranty', label: 'Warranty', content: 'Two years, parts and labour.' },
		{ value: 'gift', label: 'Gift cards', content: 'Not available yet.', disabled: true }
	];
	let several = $state<string[]>(['shipping', 'returns']);
</script>

<div class="column">
	<Accordion items={sections} multiple bind:value={several} />
	<p>value: {several.join(', ') || 'none'}</p>
</div>
```

### Heading level

```svelte
<script lang="ts">
	import { Accordion } from '@tosic/uikit-svelte/accordion';

	const sections = [
		{ value: 'shipping', label: 'Shipping', content: 'Orders ship within two working days.' },
		{ value: 'returns', label: 'Returns', content: 'Return anything within 30 days.' },
		{ value: 'warranty', label: 'Warranty', content: 'Two years, parts and labour.' },
		{ value: 'gift', label: 'Gift cards', content: 'Not available yet.', disabled: true }
	];
</script>

<Accordion items={sections} headingLevel={2} collapsible />
```

### Templates

```svelte
<script lang="ts">
	import { Accordion } from '@tosic/uikit-svelte/accordion';

	const articles = [
		{ value: 'a', label: 'Getting started', data: { minutes: 3 } },
		{ value: 'b', label: 'Theming', data: { minutes: 8 } }
	];
</script>

<Accordion items={articles} multiple>
	{#snippet header(article)}
		{article.label} <small>{article.data?.minutes} min read</small>
	{/snippet}
	{#snippet item(article)}
		<p>A {article.data?.minutes}-minute read about {article.label.toLowerCase()}.</p>
	{/snippet}
</Accordion>
```

### Change callback

```svelte
<script lang="ts">
	import { Accordion } from '@tosic/uikit-svelte/accordion';

	const sections = [
		{ value: 'shipping', label: 'Shipping', content: 'Orders ship within two working days.' },
		{ value: 'returns', label: 'Returns', content: 'Return anything within 30 days.' },
		{ value: 'warranty', label: 'Warranty', content: 'Two years, parts and labour.' },
		{ value: 'gift', label: 'Gift cards', content: 'Not available yet.', disabled: true }
	];
	let events = $state<string[]>([]);
</script>

<div class="column">
	<Accordion
		items={sections}
		collapsible
		onvaluechange={({ value: next, item, source }) =>
			(events = [`${source}: ${item.label} -> ${next ?? 'none'}`, ...events])}
	/>
	<ul>
		{#each events as event, index (index)}<li>{event}</li>{/each}
	</ul>
</div>
```

### Disabled

```svelte
<script lang="ts">
	import { Accordion } from '@tosic/uikit-svelte/accordion';

	const sections = [
		{ value: 'shipping', label: 'Shipping', content: 'Orders ship within two working days.' },
		{ value: 'returns', label: 'Returns', content: 'Return anything within 30 days.' },
		{ value: 'warranty', label: 'Warranty', content: 'Two years, parts and labour.' },
		{ value: 'gift', label: 'Gift cards', content: 'Not available yet.', disabled: true }
	];
</script>

<Accordion items={sections} disabled defaultValue="returns" />
```
