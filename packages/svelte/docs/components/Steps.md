# Steps

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/steps`, `@tosic/uikit-svelte`.

## API

### Steps

A progress list: a native `<ol>` with one `<li>` per step, showing where each stands. Give
`steps` (`{ id, label, description?, status }`) for the complete UI. Steps only presents: it
does not choose the current step or change a status.

The statuses are `complete`, `current`, `upcoming`, `blocked`, `invalid` and `optional`. Each
step shows its status as visible text, so the state never rests on colour alone; pass
`statusLabels` to replace the English texts, as a complete set. The current step carries
`aria-current="step"`, and every step `aria-posinset` and `aria-setsize`. Ids must be non-empty
and unique and at most one step may be `current`; Steps throws otherwise.

A step with `selectable: true` renders its content as a `<button type="button">` that calls
`onselect` with its id, so a flow can let the user go back to it; `onselect` is then required.
The rest render text.

The `step` snippet replaces a step's label and description and receives the step and
`{ index, count, number, statusLabel }`. Steps keeps the list item, the marker, the status text
and `aria-current`.

The component ships no CSS. A theme styles `[data-ui-steps]` with `data-orientation`, its
`[data-ui-steps-item]` with `data-status`, and the item's `marker` (the `aria-hidden` number),
`content` (the button or text), `label`, `description` and `status` parts.

**Example**

```svelte
<Steps
	aria-label="Order progress"
	steps={[
		{ id: 'placed', label: 'Placed', status: 'complete' },
		{ id: 'packed', label: 'Packed', status: 'current' },
		{ id: 'shipped', label: 'Shipped', status: 'upcoming' }
	]}
/>
```

**Props:** `StepsProps`

### StepsProps<Item extends StepsItem = StepsItem>

Props of `Steps`. `class` and every other attribute go to the `<ol>`.

| Member          | Type                                | Default                             | Description                                                                                                                                                                                                      |
| --------------- | ----------------------------------- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `steps`         | `readonly Item[]`                   |                                     | The steps, in order. Ids must be non-empty and unique, and at most one step `current`.                                                                                                                           |
| `step?`         | `Snippet<[Item, StepsItemState]>`   |                                     | Renders a step's label and description region. Steps keeps the list item, marker, status text and `aria-current`. In a selectable step it renders inside the button, so it must not contain interactive content. |
| `children?`     | `never`                             |                                     | Not available: the data source owns the structure.                                                                                                                                                               |
| `statusLabels?` | `StepsStatusLabels`                 | `English: 'Complete', 'Current', …` | The visible text of every status.                                                                                                                                                                                |
| `orientation?`  | `StepsOrientation`                  | `'horizontal'`                      | The axis the steps run along, exposed as `data-orientation`.                                                                                                                                                     |
| `onselect?`     | `(id: NoInfer<Item['id']>) => void` |                                     | Called with the id of a `selectable` step the user activates. It replaces the native `select` event handler.                                                                                                     |

Also takes every `HTMLOlAttributes` member except `children`, `role`, `aria-current`, `onselect`.

### StepsItem

One step of a `Steps` list. Extra members are kept and reach the `step` snippet.

| Member         | Type          | Default | Description                                                                               |
| -------------- | ------------- | ------- | ----------------------------------------------------------------------------------------- |
| `id`           | `string`      |         | Stable identity, used for keyed rendering and passed to `onselect`. Non-empty and unique. |
| `label`        | `string`      |         | Visible text, used when no `step` snippet is given.                                       |
| `description?` | `string`      |         | Supporting text shown below the label.                                                    |
| `status`       | `StepsStatus` |         | Where the step stands, exposed as `data-status`. At most one step may be `current`.       |
| `selectable?`  | `boolean`     | `false` | Renders the step as a button that calls `onselect`, which is then required.               |

### StepsStatus

Where a step stands: `complete` is finished, `current` is the one active step, `upcoming` is
required but not started, `blocked` waits on an outside condition, `invalid` needs correcting,
and `optional` has not started and may be skipped.

```ts
type StepsStatus = 'complete' | 'current' | 'upcoming' | 'blocked' | 'invalid' | 'optional';
```

### DataDrivenAuthoring<Source extends object, Templates extends object = object>

Data owns collection structure; optional snippets customize its presentation.

```ts
type DataDrivenAuthoring<Source extends object, Templates extends object = object> = Source &
	Templates & {
		children?: never;
	};
```

### StepsSource<Item extends StepsItem>

The data a `Steps` renders.

| Member  | Type              | Default | Description                                                                            |
| ------- | ----------------- | ------- | -------------------------------------------------------------------------------------- |
| `steps` | `readonly Item[]` |         | The steps, in order. Ids must be non-empty and unique, and at most one step `current`. |

### StepsTemplates<Item extends StepsItem>

How a `Steps` lets a consumer customize a step.

| Member  | Type                              | Default | Description                                                                                                                                                                                                      |
| ------- | --------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `step?` | `Snippet<[Item, StepsItemState]>` |         | Renders a step's label and description region. Steps keeps the list item, marker, status text and `aria-current`. In a selectable step it renders inside the button, so it must not contain interactive content. |

### StepsItemState

What the `step` snippet receives about the step it renders.

| Member        | Type     | Default | Description                                 |
| ------------- | -------- | ------- | ------------------------------------------- |
| `index`       | `number` |         | Position of the step in `steps`.            |
| `count`       | `number` |         | Number of steps.                            |
| `number`      | `number` |         | One-based position, as the marker shows it. |
| `statusLabel` | `string` |         | Visible text of the step's status.          |

### StepsStatusLabels

The visible text of every status. A set replaces the English defaults as a whole.

Also takes every member of `Record<StepsStatus, string>`.

### StepsOrientation

The axis the steps run along, exposed as `data-orientation`.

```ts
type StepsOrientation = 'horizontal' | 'vertical';
```

## Examples

### Default

```svelte
<script lang="ts">
	import { Steps } from '@tosic/uikit-svelte/steps';

	const order = [
		{ id: 'placed', label: 'Placed', description: 'Mon 8 Dec', status: 'complete' },
		{ id: 'packed', label: 'Packed', description: 'Today', status: 'current' },
		{ id: 'shipped', label: 'Shipped', status: 'upcoming' },
		{ id: 'delivered', label: 'Delivered', status: 'upcoming' }
	] as const;
</script>

<div class="frame">
	<Steps aria-label="Order progress" steps={order} />
</div>
```

### Every status, vertical

```svelte
<script lang="ts">
	import { Steps } from '@tosic/uikit-svelte/steps';

	const statuses = [
		{ id: 'complete', label: 'Account', status: 'complete' },
		{ id: 'invalid', label: 'Payment', status: 'invalid' },
		{ id: 'current', label: 'Address', status: 'current' },
		{ id: 'blocked', label: 'Verification', status: 'blocked' },
		{ id: 'optional', label: 'Newsletter', status: 'optional' },
		{ id: 'upcoming', label: 'Review', status: 'upcoming' }
	] as const;
</script>

<Steps aria-label="Sign-up progress" steps={statuses} orientation="vertical" />
```

### Selectable steps

```svelte
<script lang="ts">
	import { Steps } from '@tosic/uikit-svelte/steps';

	const sections = [
		{ id: 'profile', label: 'Profile', status: 'complete', selectable: true },
		{ id: 'billing', label: 'Billing', status: 'complete', selectable: true },
		{ id: 'review', label: 'Review', status: 'current' }
	] as const;
	let selected = $state('none');
</script>

<div class="frame">
	<Steps aria-label="Checkout" steps={sections} onselect={(id) => (selected = id)} />
	<p>selected: {selected}</p>
</div>
```

### Step snippet, localized

```svelte
<script lang="ts">
	import { Steps } from '@tosic/uikit-svelte/steps';

	const eta = [
		{ id: 'packed', label: 'Packed', status: 'complete', eta: '09:12' },
		{ id: 'transit', label: 'In transit', status: 'current', eta: '14:30' },
		{ id: 'arrived', label: 'Arrived', status: 'upcoming', eta: '18:00' }
	] as const;
</script>

<div class="frame">
	<Steps
		aria-label="Leveransstatus"
		steps={eta}
		statusLabels={{
			complete: 'Klar',
			current: 'Pågår',
			upcoming: 'Kommande',
			blocked: 'Blockerad',
			invalid: 'Ogiltig',
			optional: 'Valfri'
		}}
	>
		{#snippet step(entry, { number, count })}
			<strong>{entry.label}</strong>
			<small>{entry.eta} · {number}/{count}</small>
		{/snippet}
	</Steps>
</div>
```
