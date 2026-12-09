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

The consumer's `class` is applied to the root element; every other attribute goes to the input.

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

| Member            | Type      | Default | Description                                                       |
| ----------------- | --------- | ------- | ----------------------------------------------------------------- |
| `checked?`        | `boolean` | `false` | Bindable checked state. Mutually exclusive with `defaultChecked`. |
| `defaultChecked?` | `never`   |         | Not available with `checked`; use one or the other.               |

Takes exactly one alternative of `CheckboxBaseProps`.

### CheckboxNativeProps

Native input attributes a Checkbox forwards to its input; `class` goes to the root element.

Also takes every `HTMLInputAttributes` member except `type`, `role`, `children`, `checked`, `defaultChecked`, `onchange`, `aria-describedby`, `aria-label`, `aria-labelledby`.

### CheckboxChangeEvent

The native change event of a `Checkbox`.

| Member          | Type               | Default | Description         |
| --------------- | ------------------ | ------- | ------------------- |
| `currentTarget` | `HTMLInputElement` |         | The checkbox input. |

Also takes every member of `Event`.

### CheckboxBaseProps

Props shared by both ways of holding the checked state.

| Member              | Type                                   | Default | Description                                                                    |
| ------------------- | -------------------------------------- | ------- | ------------------------------------------------------------------------------ |
| `description?`      | `Snippet`                              |         | Optional supporting content, referenced by the input's `aria-describedby`.     |
| `aria-describedby?` | `string`                               |         | Extra description ids, merged with the generated one.                          |
| `indeterminate?`    | `boolean`                              | `false` | The native mixed state. Bindable; user activation clears it.                   |
| `onchange?`         | `(event: CheckboxChangeEvent) => void` |         | Called with the native change event after the bindable state has been updated. |

Also takes every member of `CheckboxNativeProps`.

Takes exactly one alternative of `CheckboxNameProps`.

### CheckboxNameProps

How the checkbox is named: a visible `label`, or an ARIA name when there is none.

Exactly one of these alternatives applies.

**Alternative 1**

| Member             | Type      | Default | Description                                                         |
| ------------------ | --------- | ------- | ------------------------------------------------------------------- |
| `label`            | `Snippet` |         | Visible content associated with the checkbox.                       |
| `aria-label?`      | `string`  |         | Accessible name used in addition to the label.                      |
| `aria-labelledby?` | `string`  |         | Id of an element that names the checkbox, in addition to the label. |

**Alternative 2**

| Member             | Type     | Default | Description                                                 |
| ------------------ | -------- | ------- | ----------------------------------------------------------- |
| `label?`           | `never`  |         | Omit the visible label when the control is named with ARIA. |
| `aria-label`       | `string` |         | Accessible name, required without a visible label.          |
| `aria-labelledby?` | `string` |         | Id of an element that also names the checkbox.              |

**Alternative 3**

| Member            | Type     | Default | Description                                                                  |
| ----------------- | -------- | ------- | ---------------------------------------------------------------------------- |
| `label?`          | `never`  |         | Omit the visible label when the control is named with ARIA.                  |
| `aria-label?`     | `never`  |         | Not available with `aria-labelledby`; use one or the other.                  |
| `aria-labelledby` | `string` |         | Id of the element that names the checkbox, required without a visible label. |

### CheckboxDefaultProps

`Checkbox` props with `defaultChecked`, for a checkbox that keeps its own state.

| Member            | Type      | Default | Description                                                |
| ----------------- | --------- | ------- | ---------------------------------------------------------- |
| `checked?`        | `never`   |         | Not available with `defaultChecked`; use one or the other. |
| `defaultChecked?` | `boolean` | `false` | Initial checked state, restored by a native form reset.    |

Takes exactly one alternative of `CheckboxBaseProps`.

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

### Disabled

```svelte
<script>
	import { Checkbox } from '@tosic/uikit-svelte/checkbox';
</script>

<Checkbox disabled defaultChecked>
	{#snippet label()}Managed by your administrator{/snippet}
</Checkbox>
```
