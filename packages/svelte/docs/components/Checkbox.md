# Checkbox

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/checkbox`.

## API

### Checkbox

A labelled native checkbox with bindable `checked` and `indeterminate` state.

The input owns focus, keyboard interaction, validation, form association, submission and reset.
Use `checked` with `bind:checked` for observed state, or `defaultChecked` for state the
checkbox keeps itself; the two are mutually exclusive. Without a `label`, name the control with
`aria-label` or `aria-labelledby`.

The component ships no CSS. A theme styles `[data-ui-checkbox]`, its parts and `data-state`
(`checked`, `unchecked` or `indeterminate`).

**Example**

```svelte
<Checkbox name="terms" value="accepted" bind:checked required>
	{#snippet label()}Accept the terms{/snippet}
	{#snippet description()}Required before the account can be created.{/snippet}
</Checkbox>
```

**Props:** `CheckboxProps`

### CheckboxProps

Props of `Checkbox`: `checked` or `defaultChecked`, never both.

```ts
type CheckboxProps = CheckboxControlledProps | CheckboxDefaultProps;
```

### CheckboxControlledProps

`Checkbox` props with `checked`, for `bind:checked`.

```ts
type CheckboxControlledProps = CheckboxBaseProps & {
	checked?: boolean;
	defaultChecked?: never;
};
```

### CheckboxNativeProps

Native input attributes a Checkbox forwards to its input.

### CheckboxChangeEvent

The native change event of a `Checkbox`, with its input as `currentTarget`.

| Member          | Type                  | Default | Description                                                                                                                                                                                                            |
| --------------- | --------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `currentTarget` | `EventTarget \| null` |         | The **`currentTarget`** read-only property of the Event interface identifies the element to which the event handler has been attached. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Event/currentTarget) |

Also takes every member of `Event`.

### CheckboxBaseProps

Props shared by both ways of holding the checked state.

```ts
type CheckboxBaseProps = CheckboxNativeProps &
	CheckboxNameProps & {
		description?: Snippet;
		'aria-describedby'?: string;
		indeterminate?: boolean;
		onchange?: (event: CheckboxChangeEvent) => void;
	};
```

### CheckboxNameProps

How the checkbox is named: a visible `label`, or an ARIA name when there is none.

```ts
type CheckboxNameProps =
	| {
			label: Snippet;
			'aria-label'?: string;
			'aria-labelledby'?: string;
	  }
	| {
			label?: never;
			'aria-label': string;
			'aria-labelledby'?: string;
	  }
	| {
			label?: never;
			'aria-label'?: never;
			'aria-labelledby': string;
	  };
```

### CheckboxDefaultProps

`Checkbox` props with `defaultChecked`, for a checkbox that keeps its own state.

```ts
type CheckboxDefaultProps = CheckboxBaseProps & {
	checked?: never;
	defaultChecked?: boolean;
};
```

## Examples

### Default

```svelte
<script>
	import { Checkbox } from '@tosic/uikit-svelte/checkbox';
</script>

<Checkbox name="terms" value="accepted">
	{#snippet label()}Accept the terms{/snippet}
	{#snippet description()}Required before the account can be created.{/snippet}
</Checkbox>
```

### Bound

```svelte
<script lang="ts">
	import { Checkbox } from '@tosic/uikit-svelte/checkbox';

	let updates = $state(true);
</script>

<Checkbox name="updates" bind:checked={updates}>
	{#snippet label()}Send me updates{/snippet}
</Checkbox>
```

### Indeterminate

```svelte
<script>
	import { Checkbox } from '@tosic/uikit-svelte/checkbox';
</script>

<Checkbox indeterminate aria-label="Select all rows" />
```

### Other Stories

Get the code of one of these stories with the npx storybook tools docs show-story tool and its story ID.

- Disabled (components-checkbox--disabled)
