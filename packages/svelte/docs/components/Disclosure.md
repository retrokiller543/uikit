# Disclosure

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/disclosure`.

## API

### Disclosure

One trigger that shows and hides one related content region. `trigger` renders the one real
`<button>`: spread `state.props` on it, which carries its id, `type`, `disabled`,
`aria-expanded` and `aria-controls` (left off while `mount="open"` keeps closed content out of the DOM), plus `data-ui-disclosure-trigger` and `data-state` for themes, and call `state.toggle(event)` from its `onclick`. `children`
is the content, a `role="group"` named by the trigger. The ids are generated and hydration-stable.

`toggle` does nothing when a handler of yours already called `event.preventDefault()`, so
cancelling a toggle is an `onclick` that does so before calling it. Bind `open` or set the
initial `defaultOpen`, not both. `onopenchange` reports changes made through the trigger, not ones
the parent makes.

Content stays rendered, hidden, while closed (`mount="always"`), so state inside it survives.
With `mount="open"` it is rendered only while shown and starts afresh each time.

The component ships no look. A theme styles `[data-ui-disclosure]` with `data-state="open" |
"closed"` and `data-disabled`, and `[data-ui-disclosure-trigger]` and `[data-ui-disclosure-content]` with `data-state`; the trigger
is the consumer's own button.

**Example**

```svelte
<script lang="ts">
	import { Disclosure } from '@tosic/uikit-svelte/disclosure';
</script>

<Disclosure defaultOpen>
	{#snippet trigger({ props, toggle })}
		<button {...props} onclick={toggle}>Transaction details</button>
	{/snippet}
	<p>Booked on 29 August 2026.</p>
</Disclosure>
```

**Props:** `DisclosureProps`

### DisclosureProps

Props of `Disclosure`: bind `open` or set `defaultOpen`, not both.

```ts
type DisclosureProps = DisclosureControlledProps | DisclosureDefaultProps;
```

### DisclosureControlledProps

`Disclosure` props with a bindable `open`.

| Member          | Type                                     | Default    | Description                                                                                                                                        |
| --------------- | ---------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `trigger`       | `Snippet<[DisclosureTriggerState]>`      |            | Renders the one real `<button>`. Spread `state.props` on it and call `state.toggle` from its `onclick`.                                            |
| `children`      | `Snippet`                                |            | The content region's contents.                                                                                                                     |
| `disabled?`     | `boolean`                                | `false`    | Prevents the trigger from changing the state.                                                                                                      |
| `mount?`        | `DisclosureMount`                        | `'always'` | `'always'` keeps the content rendered, hidden, so its state survives a close. `'open'` renders it only while shown, so it starts afresh each time. |
| `onopenchange?` | `(change: DisclosureOpenChange) => void` |            | Called after the trigger changes the open state; not called when the parent changes it.                                                            |
| `open?`         | `boolean`                                |            | Bindable open state. Mutually exclusive with `defaultOpen`.                                                                                        |
| `defaultOpen?`  | `never`                                  |            | Not available when `open` is bound.                                                                                                                |

Also takes every member of `DisclosureBaseProps`.

### NativeRootProps

Native `<div>` attributes, minus those the disclosure owns. They go to the root.

Also takes every `HTMLAttributes<HTMLDivElement>` member except `children`.

### DisclosureTriggerState

What the `trigger` snippet receives.

| Member     | Type                          | Default | Description                                                                                                                                                                                                                             |
| ---------- | ----------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `props`    | `DisclosureTriggerAttributes` |         | Spread onto the one real `<button>`: its id, `type`, `disabled`, `aria-expanded` and `aria-controls` (omitted while `mount="open"` keeps the content out of the DOM), and the `data-ui-disclosure-trigger` and `data-state` attributes. |
| `open`     | `boolean`                     |         | Whether the content is shown.                                                                                                                                                                                                           |
| `disabled` | `boolean`                     |         | Whether the trigger is disabled.                                                                                                                                                                                                        |
| `toggle`   | `(event: MouseEvent) => void` |         | Flips the state for the click event. Does nothing when a handler already called `event.preventDefault()`, so the consumer's own `onclick` can cancel the toggle.                                                                        |

### DisclosureTriggerAttributes

The attributes `state.props` carries: the trigger's ARIA plus the part marker and state a theme styles.

| Member                       | Type                 | Default | Description                                                                         |
| ---------------------------- | -------------------- | ------- | ----------------------------------------------------------------------------------- |
| `id`                         | `string`             |         | Hydration-stable id, which the content region names itself by.                      |
| `type`                       | `'button'`           |         | Always `'button'`, so the trigger never submits a form.                             |
| `disabled`                   | `boolean`            |         | Whether the disclosure is disabled.                                                 |
| `aria-expanded`              | `boolean`            |         | Whether the content is shown.                                                       |
| `aria-controls?`             | `string`             |         | The id of the content region; absent while that region is not rendered.             |
| `data-ui-disclosure-trigger` | `''`                 |         | Marks the trigger as the disclosure's `trigger` part. Present, with an empty value. |
| `data-state`                 | `'open' \| 'closed'` |         | `'open'` or `'closed'`, as on the root.                                             |

### DisclosureTriggerProps

The attributes of a disclosure trigger button: identity, state and the link to its content.

| Member           | Type       | Default | Description                                                             |
| ---------------- | ---------- | ------- | ----------------------------------------------------------------------- |
| `id`             | `string`   |         | Hydration-stable id, which the content region names itself by.          |
| `type`           | `'button'` |         | Always `'button'`, so the trigger never submits a form.                 |
| `disabled`       | `boolean`  |         | Whether the disclosure is disabled.                                     |
| `aria-expanded`  | `boolean`  |         | Whether the content is shown.                                           |
| `aria-controls?` | `string`   |         | The id of the content region; absent while that region is not rendered. |

### DisclosureOpenChange

The change `onopenchange` reports.

| Member    | Type                         | Default | Description                              |
| --------- | ---------------------------- | ------- | ---------------------------------------- |
| `open`    | `boolean`                    |         | The open state after the change.         |
| `source`  | `DisclosureOpenChangeSource` |         | What caused the change.                  |
| `trigger` | `HTMLElement`                |         | The trigger element the click came from. |

### DisclosureOpenChangeSource

What opened or closed a `Disclosure`.

```ts
type DisclosureOpenChangeSource = 'trigger';
```

### DisclosureBaseProps

Props every `Disclosure` takes, however its open state is kept.

| Member          | Type                                     | Default    | Description                                                                                                                                        |
| --------------- | ---------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `trigger`       | `Snippet<[DisclosureTriggerState]>`      |            | Renders the one real `<button>`. Spread `state.props` on it and call `state.toggle` from its `onclick`.                                            |
| `children`      | `Snippet`                                |            | The content region's contents.                                                                                                                     |
| `disabled?`     | `boolean`                                | `false`    | Prevents the trigger from changing the state.                                                                                                      |
| `mount?`        | `DisclosureMount`                        | `'always'` | `'always'` keeps the content rendered, hidden, so its state survives a close. `'open'` renders it only while shown, so it starts afresh each time. |
| `onopenchange?` | `(change: DisclosureOpenChange) => void` |            | Called after the trigger changes the open state; not called when the parent changes it.                                                            |

Also takes every member of `NativeRootProps`.

### DisclosureMount

How closed content is kept: rendered and hidden, or not rendered at all.

```ts
type DisclosureMount = 'always' | 'open';
```

### DisclosureDefaultProps

`Disclosure` props with an initial `defaultOpen`.

| Member          | Type                                     | Default    | Description                                                                                                                                        |
| --------------- | ---------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `trigger`       | `Snippet<[DisclosureTriggerState]>`      |            | Renders the one real `<button>`. Spread `state.props` on it and call `state.toggle` from its `onclick`.                                            |
| `children`      | `Snippet`                                |            | The content region's contents.                                                                                                                     |
| `disabled?`     | `boolean`                                | `false`    | Prevents the trigger from changing the state.                                                                                                      |
| `mount?`        | `DisclosureMount`                        | `'always'` | `'always'` keeps the content rendered, hidden, so its state survives a close. `'open'` renders it only while shown, so it starts afresh each time. |
| `onopenchange?` | `(change: DisclosureOpenChange) => void` |            | Called after the trigger changes the open state; not called when the parent changes it.                                                            |
| `open?`         | `never`                                  |            | Not available when `defaultOpen` sets the initial state.                                                                                           |
| `defaultOpen?`  | `boolean`                                | `false`    | Initial state when `open` is not bound.                                                                                                            |

Also takes every member of `DisclosureBaseProps`.

## Examples

### Default

```svelte
<script>
	import { Disclosure } from '@tosic/uikit-svelte/disclosure';
</script>

<Disclosure>
	{#snippet trigger({ props, toggle })}
		<button {...props} onclick={toggle}>Transaction details</button>
	{/snippet}
	<p>Booked on 29 August 2026.</p>
</Disclosure>
```

### Open by default

```svelte
<script>
	import { Disclosure } from '@tosic/uikit-svelte/disclosure';
</script>

<Disclosure defaultOpen>
	{#snippet trigger({ props, toggle })}
		<button {...props} onclick={toggle}>Transaction details</button>
	{/snippet}
	<p>Booked on 29 August 2026.</p>
</Disclosure>
```

### Bound

```svelte
<script lang="ts">
	import { Disclosure } from '@tosic/uikit-svelte/disclosure';

	let open = $state(false);
</script>

<div class="column">
	<Disclosure bind:open>
		{#snippet trigger({ props, toggle })}
			<button {...props} onclick={toggle}>Transaction details</button>
		{/snippet}
		<p>Booked on 29 August 2026.</p>
	</Disclosure>
	<button type="button" onclick={() => (open = !open)}>Toggle from outside</button>
	<p>open: {open}</p>
</div>
```

### Lazy content

```svelte
<script>
	import { Disclosure } from '@tosic/uikit-svelte/disclosure';
</script>

<Disclosure mount="open">
	{#snippet trigger({ props, toggle })}
		<button {...props} onclick={toggle}>Nickname</button>
	{/snippet}
	<label>Nickname <input value="Everyday" /></label>
</Disclosure>
```

### Disabled

```svelte
<script>
	import { Disclosure } from '@tosic/uikit-svelte/disclosure';
</script>

<Disclosure disabled>
	{#snippet trigger({ props, toggle })}
		<button {...props} onclick={toggle}>Transaction details</button>
	{/snippet}
	<p>Booked on 29 August 2026.</p>
</Disclosure>
```

### Cancelled toggle

```svelte
<script lang="ts">
	import { Disclosure } from '@tosic/uikit-svelte/disclosure';

	let events = $state<string[]>([]);
</script>

<div class="column">
	<Disclosure onopenchange={({ open: next }) => (events = [`open: ${next}`, ...events])}>
		{#snippet trigger({ props, toggle })}
			<button
				{...props}
				onclick={(event) => {
					if (!event.shiftKey) event.preventDefault();
					toggle(event);
				}}
			>
				Shift-click to open
			</button>
		{/snippet}
		<p>Opened with Shift held.</p>
	</Disclosure>
	<ul>
		{#each events as event, index (index)}<li>{event}</li>{/each}
	</ul>
</div>
```
