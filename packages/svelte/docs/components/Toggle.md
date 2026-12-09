# Toggle

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/toggle`.

## API

### Toggle

A two-state action: a native `<button type="button">` with `aria-pressed`. Use it for an action
whose pressed state can be turned on and off, such as pinning a panel or showing formatting. It is
not a switch: it exposes pressed-button semantics, not a persistent on/off setting. Bind `pressed`
or set the initial `defaultPressed`; the `children` snippet receives the current pressed and
disabled state. `onclick` runs first and `preventDefault()` cancels the change.
Keep the accessible name constant: the pressed state is announced by `aria-pressed`, so never
change the label with it. Use the state only for a visual cue such as an `aria-hidden` icon.

The component ships no CSS. A theme styles `[data-ui-toggle]` and `data-state="on" | "off"`.

**Example**

```svelte
<script lang="ts">
	import { Toggle } from '@tosic/uikit-svelte/toggle';

	let pinned = $state(false);
</script>

<Toggle bind:pressed={pinned}>
	{#snippet children()}Pin panel{/snippet}
</Toggle>
```

**Props:** `ToggleProps`

### ToggleProps

Props of `Toggle`: bind `pressed`, or set `defaultPressed`, not both.

```ts
type ToggleProps = ToggleControlledProps | ToggleDefaultProps;
```

### ToggleControlledProps

`Toggle` props with a bindable `pressed`.

| Member             | Type                              | Default | Description                                                                           |
| ------------------ | --------------------------------- | ------- | ------------------------------------------------------------------------------------- |
| `children`         | `Snippet<[ToggleState]>`          |         | The button's contents, given the current pressed and disabled state.                  |
| `onpressedchange?` | `(change: ToggleChange) => void`  |         | Called after an uncancelled activation changes the pressed state.                     |
| `onclick?`         | `HTMLButtonAttributes['onclick']` |         | Runs before the pressed state changes. Calling `preventDefault()` cancels the change. |
| `pressed?`         | `boolean`                         | `false` | Bindable pressed state.                                                               |
| `defaultPressed?`  | `never`                           |         | Not available when `pressed` is bound.                                                |

Also takes every member of `ToggleBaseProps`.

### ToggleState

What a `Toggle`'s `children` snippet receives.

| Member     | Type      | Default | Description                                    |
| ---------- | --------- | ------- | ---------------------------------------------- |
| `pressed`  | `boolean` |         | Whether the button is currently pressed.       |
| `disabled` | `boolean` |         | Whether native button interaction is disabled. |

### ToggleChange

What `onpressedchange` receives after an uncancelled activation.

| Member          | Type                 | Default | Description                                                   |
| --------------- | -------------------- | ------- | ------------------------------------------------------------- |
| `pressed`       | `boolean`            |         | The next pressed state.                                       |
| `source`        | `ToggleChangeSource` |         | The native interaction that changed the state.                |
| `button`        | `HTMLButtonElement`  |         | The toggle's `<button>`.                                      |
| `originalEvent` | `MouseEvent`         |         | The click event that pointer or keyboard activation produced. |

### ToggleChangeSource

The native interaction that changed a `Toggle`.

```ts
type ToggleChangeSource = 'pointer' | 'keyboard';
```

### ToggleBaseProps

Props shared by both ways of setting the initial state of a `Toggle`.

| Member             | Type                              | Default | Description                                                                           |
| ------------------ | --------------------------------- | ------- | ------------------------------------------------------------------------------------- |
| `children`         | `Snippet<[ToggleState]>`          |         | The button's contents, given the current pressed and disabled state.                  |
| `onpressedchange?` | `(change: ToggleChange) => void`  |         | Called after an uncancelled activation changes the pressed state.                     |
| `onclick?`         | `HTMLButtonAttributes['onclick']` |         | Runs before the pressed state changes. Calling `preventDefault()` cancels the change. |

Also takes every `HTMLButtonAttributes` member except `aria-pressed`, `children`, `onclick`, `type`.

### ToggleDefaultProps

`Toggle` props that only set the initial state.

| Member             | Type                              | Default | Description                                                                           |
| ------------------ | --------------------------------- | ------- | ------------------------------------------------------------------------------------- |
| `children`         | `Snippet<[ToggleState]>`          |         | The button's contents, given the current pressed and disabled state.                  |
| `onpressedchange?` | `(change: ToggleChange) => void`  |         | Called after an uncancelled activation changes the pressed state.                     |
| `onclick?`         | `HTMLButtonAttributes['onclick']` |         | Runs before the pressed state changes. Calling `preventDefault()` cancels the change. |
| `pressed?`         | `never`                           |         | Not available when `defaultPressed` sets the initial state.                           |
| `defaultPressed?`  | `boolean`                         | `false` | Initial pressed state when `pressed` is not bound.                                    |

Also takes every member of `ToggleBaseProps`.

## Examples

### Bound

```svelte
<script lang="ts">
	import { Toggle } from '@tosic/uikit-svelte/toggle';

	let pinned = $state(false);
</script>

<div class="column">
	<Toggle bind:pressed={pinned}>
		{#snippet children()}Pin panel{/snippet}
	</Toggle>
	<p>pressed: {pinned}</p>
</div>
```

### Initially pressed

```svelte
<script>
	import { Toggle } from '@tosic/uikit-svelte/toggle';
</script>

<Toggle defaultPressed>
	{#snippet children()}Bold{/snippet}
</Toggle>
```

### Change source

```svelte
<script lang="ts">
	import { Toggle } from '@tosic/uikit-svelte/toggle';

	let events = $state<string[]>([]);
</script>

<div class="column">
	<Toggle
		onpressedchange={({ pressed, source }) => (events = [`${source}: ${pressed}`, ...events])}
	>
		{#snippet children(state)}Show formatting{/snippet}
	</Toggle>
	<ul>
		{#each events as event, index (index)}<li>{event}</li>{/each}
	</ul>
</div>
```

### Disabled

```svelte
<script>
	import { Toggle } from '@tosic/uikit-svelte/toggle';
</script>

<Toggle disabled>
	{#snippet children()}Unavailable{/snippet}
</Toggle>
```
