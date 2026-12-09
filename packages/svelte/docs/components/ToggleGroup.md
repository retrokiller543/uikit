# ToggleGroup

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/toggle-group`, `@tosic/uikit-svelte`.

## API

### ToggleGroup

A `role="group"` of native `<button aria-pressed>` items that select one value or several. Give
`options` for the complete UI, and an optional `option` snippet to change what each button shows.
`type` picks `'single'` or `'multiple'`; bind `value` or set the initial `defaultValue`. Name the
group with `aria-label` or `aria-labelledby`. `required` keeps a single group from clearing its
selection. Every button is its own tab stop: there is no roving focus.
`onvaluechange` receives the new and previous value, the option (with its `data`) and whether
the pointer or the keyboard did it.

A `value` that is not in `options` presses no button; in `multiple` it stays in the array.
Single mode suits toolbar-style choices. For a form choice where exclusivity must be announced,
use RadioGroup.

Keep each button's accessible name constant: `aria-pressed` announces the state, so the `option`
snippet may change an `aria-hidden` cue from `state.selected`, never the label.

The component ships no CSS, so without a theme pressed and unpressed buttons look alike: show a
cue such as an `aria-hidden` check in the `option` snippet. A theme styles
`[data-ui-toggle-group]` with `data-type`, `data-size`, `data-segmented`, `data-full-width` and
`data-disabled`, and each
`[data-ui-toggle-group-item]` with `data-state="on" | "off"` and `data-disabled`.

**Example**

```svelte
<script lang="ts">
	import { ToggleGroup } from '@tosic/uikit-svelte/toggle-group';

	const columns = [
		{ value: 'name', label: 'Name' },
		{ value: 'email', label: 'Email' }
	];
	let visible = $state<string[]>(['name']);
</script>

<ToggleGroup type="multiple" aria-label="Visible columns" options={columns} bind:value={visible}>
	{#snippet option(column, state)}
		<span aria-hidden="true">{state.selected ? '✓' : '+'}</span>
		{column.label}
	{/snippet}
</ToggleGroup>
```

**Props:** `ToggleGroupProps`

### ToggleGroupProps<Value extends string = string, Data = unknown>

Props of `ToggleGroup`: `type` picks single or multiple selection, `options` is the data,
and `value` is bound or `defaultValue` set, not both.

Takes exactly one of `ToggleGroupSingleControlledProps<Value, Data>` or `ToggleGroupSingleDefaultProps<Value, Data>` or `ToggleGroupMultipleControlledProps<Value, Data>` or `ToggleGroupMultipleDefaultProps<Value, Data>`.

Takes exactly one alternative of `AccessibleName`.

### ToggleGroupSingleControlledProps<Value extends string = string, Data = unknown>

`ToggleGroup` props that select one value, with a bindable `value`.

| Member           | Type                                                                                | Default    | Description                                                                                                                                          |
| ---------------- | ----------------------------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `options`        | `readonly ToggleGroupOption<Value, Data>[]`                                         |            | The buttons, in order. Their `value`s must be non-empty and unique.                                                                                  |
| `option?`        | `Snippet<[ToggleGroupOption<NoInfer<Value>, NoInfer<Data>>, ToggleGroupItemState]>` |            | Renders one button's contents in place of `option.label`. Keep the accessible name constant: change only a visual cue with `state`, never the label. |
| `children?`      | `never`                                                                             |            | Not available: the data source owns the structure.                                                                                                   |
| `disabled?`      | `boolean`                                                                           | `false`    | Disables every button and keeps the selection.                                                                                                       |
| `size?`          | `'small' \| 'medium' \| 'large'`                                                    | `'medium'` | Visual density, exposed as `data-size`.                                                                                                              |
| `segmented?`     | `boolean`                                                                           | `false`    | Joins the buttons into one segmented control, exposed as `data-segmented`.                                                                           |
| `fullWidth?`     | `boolean`                                                                           | `false`    | Lets the buttons share the available width, exposed as `data-full-width`.                                                                            |
| `type`           | `'single'`                                                                          |            | Selects at most one button.                                                                                                                          |
| `required?`      | `boolean`                                                                           | `false`    | Once a button is selected, pressing it again does not clear it. Does not select one initially; set `defaultValue` or `value`.                        |
| `value?`         | `NoInfer<Value> \| undefined`                                                       |            | Bindable selected value; `undefined` selects nothing.                                                                                                |
| `defaultValue?`  | `never`                                                                             |            | Not available when `value` is bound.                                                                                                                 |
| `onvaluechange?` | `(change: ToggleGroupSingleChange<NoInfer<Value>, NoInfer<Data>>) => void`          |            | Called after a button changes the selection.                                                                                                         |

Also takes every member of `ToggleGroupBaseProps<Value, Data>`.

### NativeGroupProps

Native `<div>` attributes, minus those the group owns.

Also takes every `HTMLAttributes<HTMLDivElement>` member except `children`, `role`, `aria-label`, `aria-labelledby`.

### ToggleGroupSource<Value extends string, Data>

The data a `ToggleGroup` renders.

| Member    | Type                                        | Default | Description                                                         |
| --------- | ------------------------------------------- | ------- | ------------------------------------------------------------------- |
| `options` | `readonly ToggleGroupOption<Value, Data>[]` |         | The buttons, in order. Their `value`s must be non-empty and unique. |

### ToggleGroupOption<Value extends string = string, Data = unknown>

One button of a `ToggleGroup`.

| Member      | Type      | Default | Description                                                               |
| ----------- | --------- | ------- | ------------------------------------------------------------------------- |
| `value`     | `Value`   |         | Stable, non-empty, unique identity; it is what the group's `value` holds. |
| `label`     | `string`  |         | Visible text of the button, used when no `option` snippet is given.       |
| `disabled?` | `boolean` | `false` | Disables this button alone.                                               |
| `data?`     | `Data`    |         | Consumer data, kept for the `option` snippet and `onvaluechange`.         |

### ToggleGroupTemplates<Value extends string, Data>

How a `ToggleGroup` lets a consumer customize its buttons.

| Member    | Type                                                                                | Default | Description                                                                                                                                          |
| --------- | ----------------------------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `option?` | `Snippet<[ToggleGroupOption<NoInfer<Value>, NoInfer<Data>>, ToggleGroupItemState]>` |         | Renders one button's contents in place of `option.label`. Keep the accessible name constant: change only a visual cue with `state`, never the label. |

### ToggleGroupItemState

What a `ToggleGroup`'s `option` snippet receives about the button it renders.

| Member     | Type      | Default | Description                                          |
| ---------- | --------- | ------- | ---------------------------------------------------- |
| `disabled` | `boolean` |         | True when the item cannot be activated or selected.  |
| `selected` | `boolean` |         | True when the item is part of the current selection. |

### SelectableItemState

State for items of a selectable collection: the collection state plus whether the item is selected.

| Member     | Type      | Default | Description                                                   |
| ---------- | --------- | ------- | ------------------------------------------------------------- |
| `active`   | `boolean` |         | True when this is the collection's active (highlighted) item. |
| `disabled` | `boolean` |         | True when the item cannot be activated or selected.           |
| `selected` | `boolean` |         | True when the item is part of the current selection.          |

### CollectionItemState

State a collection item snippet receives about the item it renders.

| Member     | Type      | Default | Description                                                   |
| ---------- | --------- | ------- | ------------------------------------------------------------- |
| `active`   | `boolean` |         | True when this is the collection's active (highlighted) item. |
| `disabled` | `boolean` |         | True when the item cannot be activated or selected.           |

### ToggleGroupSingleChange<Value extends string = string, Data = unknown>

The change of a `type="single"` group: the selection is one value or `undefined`.

| Member          | Type                             | Default | Description                                                   |
| --------------- | -------------------------------- | ------- | ------------------------------------------------------------- |
| `value`         | `Value \| undefined`             |         | The selection after the change.                               |
| `previousValue` | `Value \| undefined`             |         | The selection before the change.                              |
| `option`        | `ToggleGroupOption<Value, Data>` |         | The option whose button was activated.                        |
| `source`        | `ToggleGroupChangeSource`        |         | The native interaction that changed the selection.            |
| `button`        | `HTMLButtonElement`              |         | The activated `<button>`.                                     |
| `originalEvent` | `MouseEvent`                     |         | The click event that pointer or keyboard activation produced. |

### ToggleGroupChangeSource

The native interaction that changed a `ToggleGroup`.

```ts
type ToggleGroupChangeSource = 'pointer' | 'keyboard';
```

### ToggleGroupBaseProps<Value extends string, Data>

Props every `ToggleGroup` takes, however it selects.

| Member       | Type                                                                                | Default    | Description                                                                                                                                          |
| ------------ | ----------------------------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `options`    | `readonly ToggleGroupOption<Value, Data>[]`                                         |            | The buttons, in order. Their `value`s must be non-empty and unique.                                                                                  |
| `option?`    | `Snippet<[ToggleGroupOption<NoInfer<Value>, NoInfer<Data>>, ToggleGroupItemState]>` |            | Renders one button's contents in place of `option.label`. Keep the accessible name constant: change only a visual cue with `state`, never the label. |
| `children?`  | `never`                                                                             |            | Not available: the data source owns the structure.                                                                                                   |
| `disabled?`  | `boolean`                                                                           | `false`    | Disables every button and keeps the selection.                                                                                                       |
| `size?`      | `'small' \| 'medium' \| 'large'`                                                    | `'medium'` | Visual density, exposed as `data-size`.                                                                                                              |
| `segmented?` | `boolean`                                                                           | `false`    | Joins the buttons into one segmented control, exposed as `data-segmented`.                                                                           |
| `fullWidth?` | `boolean`                                                                           | `false`    | Lets the buttons share the available width, exposed as `data-full-width`.                                                                            |

Also takes every member of `NativeGroupProps`.

### DataDrivenAuthoring<Source extends object, Templates extends object = object>

Data owns collection structure; optional snippets customize its presentation.

```ts
type DataDrivenAuthoring<Source extends object, Templates extends object = object> = Source &
	Templates & {
		children?: never;
	};
```

### ToggleGroupSingleDefaultProps<Value extends string = string, Data = unknown>

`ToggleGroup` props that select one value, with an initial `defaultValue`.

| Member           | Type                                                                                | Default    | Description                                                                                                                                          |
| ---------------- | ----------------------------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `options`        | `readonly ToggleGroupOption<Value, Data>[]`                                         |            | The buttons, in order. Their `value`s must be non-empty and unique.                                                                                  |
| `option?`        | `Snippet<[ToggleGroupOption<NoInfer<Value>, NoInfer<Data>>, ToggleGroupItemState]>` |            | Renders one button's contents in place of `option.label`. Keep the accessible name constant: change only a visual cue with `state`, never the label. |
| `children?`      | `never`                                                                             |            | Not available: the data source owns the structure.                                                                                                   |
| `disabled?`      | `boolean`                                                                           | `false`    | Disables every button and keeps the selection.                                                                                                       |
| `size?`          | `'small' \| 'medium' \| 'large'`                                                    | `'medium'` | Visual density, exposed as `data-size`.                                                                                                              |
| `segmented?`     | `boolean`                                                                           | `false`    | Joins the buttons into one segmented control, exposed as `data-segmented`.                                                                           |
| `fullWidth?`     | `boolean`                                                                           | `false`    | Lets the buttons share the available width, exposed as `data-full-width`.                                                                            |
| `type`           | `'single'`                                                                          |            | Selects at most one button.                                                                                                                          |
| `required?`      | `boolean`                                                                           | `false`    | Once a button is selected, pressing it again does not clear it. Does not select one initially; set `defaultValue` or `value`.                        |
| `value?`         | `never`                                                                             |            | Not available when `defaultValue` sets the initial selection.                                                                                        |
| `defaultValue?`  | `NoInfer<Value>`                                                                    |            | Initial selected value when `value` is not bound.                                                                                                    |
| `onvaluechange?` | `(change: ToggleGroupSingleChange<NoInfer<Value>, NoInfer<Data>>) => void`          |            | Called after a button changes the selection.                                                                                                         |

Also takes every member of `ToggleGroupBaseProps<Value, Data>`.

### ToggleGroupMultipleControlledProps<Value extends string = string, Data = unknown>

`ToggleGroup` props that select several values, with a bindable `value`.

| Member           | Type                                                                                | Default    | Description                                                                                                                                          |
| ---------------- | ----------------------------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `options`        | `readonly ToggleGroupOption<Value, Data>[]`                                         |            | The buttons, in order. Their `value`s must be non-empty and unique.                                                                                  |
| `option?`        | `Snippet<[ToggleGroupOption<NoInfer<Value>, NoInfer<Data>>, ToggleGroupItemState]>` |            | Renders one button's contents in place of `option.label`. Keep the accessible name constant: change only a visual cue with `state`, never the label. |
| `children?`      | `never`                                                                             |            | Not available: the data source owns the structure.                                                                                                   |
| `disabled?`      | `boolean`                                                                           | `false`    | Disables every button and keeps the selection.                                                                                                       |
| `size?`          | `'small' \| 'medium' \| 'large'`                                                    | `'medium'` | Visual density, exposed as `data-size`.                                                                                                              |
| `segmented?`     | `boolean`                                                                           | `false`    | Joins the buttons into one segmented control, exposed as `data-segmented`.                                                                           |
| `fullWidth?`     | `boolean`                                                                           | `false`    | Lets the buttons share the available width, exposed as `data-full-width`.                                                                            |
| `type`           | `'multiple'`                                                                        |            | Selects any number of buttons.                                                                                                                       |
| `required?`      | `never`                                                                             |            | Only a `type="single"` group can be required.                                                                                                        |
| `value?`         | `readonly NoInfer<Value>[]`                                                         |            | Bindable selected values.                                                                                                                            |
| `defaultValue?`  | `never`                                                                             |            | Not available when `value` is bound.                                                                                                                 |
| `onvaluechange?` | `(change: ToggleGroupMultipleChange<NoInfer<Value>, NoInfer<Data>>) => void`        |            | Called after a button changes the selection.                                                                                                         |

Also takes every member of `ToggleGroupBaseProps<Value, Data>`.

### ToggleGroupMultipleChange<Value extends string = string, Data = unknown>

The change of a `type="multiple"` group: the selection is a list of values.

| Member          | Type                             | Default | Description                                                   |
| --------------- | -------------------------------- | ------- | ------------------------------------------------------------- |
| `value`         | `readonly Value[]`               |         | The selection after the change.                               |
| `previousValue` | `readonly Value[]`               |         | The selection before the change.                              |
| `option`        | `ToggleGroupOption<Value, Data>` |         | The option whose button was activated.                        |
| `source`        | `ToggleGroupChangeSource`        |         | The native interaction that changed the selection.            |
| `button`        | `HTMLButtonElement`              |         | The activated `<button>`.                                     |
| `originalEvent` | `MouseEvent`                     |         | The click event that pointer or keyboard activation produced. |

### ToggleGroupMultipleDefaultProps<Value extends string = string, Data = unknown>

`ToggleGroup` props that select several values, with an initial `defaultValue`.

| Member           | Type                                                                                | Default    | Description                                                                                                                                          |
| ---------------- | ----------------------------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `options`        | `readonly ToggleGroupOption<Value, Data>[]`                                         |            | The buttons, in order. Their `value`s must be non-empty and unique.                                                                                  |
| `option?`        | `Snippet<[ToggleGroupOption<NoInfer<Value>, NoInfer<Data>>, ToggleGroupItemState]>` |            | Renders one button's contents in place of `option.label`. Keep the accessible name constant: change only a visual cue with `state`, never the label. |
| `children?`      | `never`                                                                             |            | Not available: the data source owns the structure.                                                                                                   |
| `disabled?`      | `boolean`                                                                           | `false`    | Disables every button and keeps the selection.                                                                                                       |
| `size?`          | `'small' \| 'medium' \| 'large'`                                                    | `'medium'` | Visual density, exposed as `data-size`.                                                                                                              |
| `segmented?`     | `boolean`                                                                           | `false`    | Joins the buttons into one segmented control, exposed as `data-segmented`.                                                                           |
| `fullWidth?`     | `boolean`                                                                           | `false`    | Lets the buttons share the available width, exposed as `data-full-width`.                                                                            |
| `type`           | `'multiple'`                                                                        |            | Selects any number of buttons.                                                                                                                       |
| `required?`      | `never`                                                                             |            | Only a `type="single"` group can be required.                                                                                                        |
| `value?`         | `never`                                                                             |            | Not available when `defaultValue` sets the initial selection.                                                                                        |
| `defaultValue?`  | `readonly NoInfer<Value>[]`                                                         | `[]`       | Initial selected values when `value` is not bound.                                                                                                   |
| `onvaluechange?` | `(change: ToggleGroupMultipleChange<NoInfer<Value>, NoInfer<Data>>) => void`        |            | Called after a button changes the selection.                                                                                                         |

Also takes every member of `ToggleGroupBaseProps<Value, Data>`.

### AccessibleName

Exactly one way to name an element: a literal label or a reference to visible text. Giving both,
or neither, is a type error.

Exactly one of these alternatives applies.

**Alternative 1**

| Member             | Type     | Default | Description                                |
| ------------------ | -------- | ------- | ------------------------------------------ |
| `aria-label`       | `string` |         | Accessible name announced for the element. |
| `aria-labelledby?` | `never`  |         | Not allowed together with `aria-label`.    |

**Alternative 2**

| Member            | Type     | Default | Description                                          |
| ----------------- | -------- | ------- | ---------------------------------------------------- |
| `aria-label?`     | `never`  |         | Not allowed together with `aria-labelledby`.         |
| `aria-labelledby` | `string` |         | ID reference to visible text that names the element. |

## Examples

### Single

```svelte
<script lang="ts">
	import { ToggleGroup } from '@tosic/uikit-svelte/toggle-group';

	const alignments = [
		{ value: 'start', label: 'Start' },
		{ value: 'center', label: 'Center' },
		{ value: 'end', label: 'End' }
	];
	let alignment = $state<string | undefined>('center');
</script>

<div class="column">
	<ToggleGroup
		type="single"
		aria-label="Text alignment"
		options={alignments}
		bind:value={alignment}
	/>
	<p>value: {alignment ?? 'none'}</p>
</div>
```

### Required single

```svelte
<script lang="ts">
	import { ToggleGroup } from '@tosic/uikit-svelte/toggle-group';

	const alignments = [
		{ value: 'start', label: 'Start' },
		{ value: 'center', label: 'Center' },
		{ value: 'end', label: 'End' }
	];
</script>

<ToggleGroup
	type="single"
	required
	aria-label="Text alignment"
	options={alignments}
	defaultValue="start"
/>
```

### Multiple

```svelte
<script lang="ts">
	import { ToggleGroup } from '@tosic/uikit-svelte/toggle-group';

	const columns = [
		{ value: 'name', label: 'Name', data: { width: 160 } },
		{ value: 'email', label: 'Email', data: { width: 240 } },
		{ value: 'role', label: 'Role', data: { width: 120 } },
		{ value: 'notes', label: 'Notes', disabled: true, data: { width: 320 } }
	];
	let visible = $state<string[]>(['name', 'email']);
</script>

<div class="column">
	<ToggleGroup
		type="multiple"
		aria-label="Visible columns"
		options={columns}
		bind:value={visible}
	/>
	<p>value: {visible.join(', ') || 'none'}</p>
</div>
```

### Option snippet

```svelte
<script lang="ts">
	import { ToggleGroup } from '@tosic/uikit-svelte/toggle-group';

	const columns = [
		{ value: 'name', label: 'Name', data: { width: 160 } },
		{ value: 'email', label: 'Email', data: { width: 240 } },
		{ value: 'role', label: 'Role', data: { width: 120 } },
		{ value: 'notes', label: 'Notes', disabled: true, data: { width: 320 } }
	];
</script>

<ToggleGroup type="multiple" aria-label="Visible columns" options={columns} defaultValue={['role']}>
	{#snippet option(column, state)}
		<span aria-hidden="true">{state.selected ? '✓' : '+'}</span>
		{column.label}
		<small>{column.data?.width}px</small>
	{/snippet}
</ToggleGroup>
```

### Change callback

```svelte
<script lang="ts">
	import { ToggleGroup } from '@tosic/uikit-svelte/toggle-group';

	const alignments = [
		{ value: 'start', label: 'Start' },
		{ value: 'center', label: 'Center' },
		{ value: 'end', label: 'End' }
	];
	let events = $state<string[]>([]);
</script>

<div class="column">
	<ToggleGroup
		type="single"
		aria-label="Text alignment"
		options={alignments}
		onvaluechange={({ value, option, source }) =>
			(events = [`${source}: ${option.label} -> ${value ?? 'none'}`, ...events])}
	/>
	<ul>
		{#each events as event, index (index)}<li>{event}</li>{/each}
	</ul>
</div>
```

### Segmented

```svelte
<script lang="ts">
	import { ToggleGroup } from '@tosic/uikit-svelte/toggle-group';

	const alignments = [
		{ value: 'start', label: 'Start' },
		{ value: 'center', label: 'Center' },
		{ value: 'end', label: 'End' }
	];
</script>

<div class="column">
	<ToggleGroup
		type="single"
		segmented
		aria-label="Text alignment"
		options={alignments}
		defaultValue="start"
	/>
	<ToggleGroup
		type="single"
		segmented
		fullWidth
		size="large"
		aria-label="Text alignment, full width"
		options={alignments}
		defaultValue="end"
	/>
</div>
```

### Sizes

```svelte
<script lang="ts">
	import { ToggleGroup } from '@tosic/uikit-svelte/toggle-group';

	const alignments = [
		{ value: 'start', label: 'Start' },
		{ value: 'center', label: 'Center' },
		{ value: 'end', label: 'End' }
	];
</script>

<div class="column">
	<ToggleGroup
		type="single"
		size="small"
		aria-label="Small"
		options={alignments}
		defaultValue="start"
	/>
	<ToggleGroup
		type="single"
		size="medium"
		aria-label="Medium"
		options={alignments}
		defaultValue="start"
	/>
	<ToggleGroup
		type="single"
		size="large"
		aria-label="Large"
		options={alignments}
		defaultValue="start"
	/>
</div>
```

### Disabled

```svelte
<script lang="ts">
	import { ToggleGroup } from '@tosic/uikit-svelte/toggle-group';

	const alignments = [
		{ value: 'start', label: 'Start' },
		{ value: 'center', label: 'Center' },
		{ value: 'end', label: 'End' }
	];
	const columns = [
		{ value: 'name', label: 'Name', data: { width: 160 } },
		{ value: 'email', label: 'Email', data: { width: 240 } },
		{ value: 'role', label: 'Role', data: { width: 120 } },
		{ value: 'notes', label: 'Notes', disabled: true, data: { width: 320 } }
	];
</script>

<div class="column">
	<ToggleGroup
		disabled
		type="single"
		aria-label="Whole group disabled"
		options={alignments}
		defaultValue="start"
	/>
	<ToggleGroup
		type="single"
		aria-label="One option disabled"
		options={columns}
		defaultValue="name"
	/>
</div>
```
