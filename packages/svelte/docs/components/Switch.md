# Switch

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/switch`.

## API

### Switch

A labelled on/off switch: a native checkbox input with `role="switch"` and `aria-checked`, so it
keeps focus, keyboard, validation, form submission (`name`, `value`) and reset, and screen
readers announce it as a switch. Use `checked` with `bind:checked` for observed state, or
`defaultChecked` for state the switch keeps itself; the two are mutually exclusive.

The component ships no CSS and no track or thumb element. A theme draws them on the input
(`appearance: none` with a pseudo-element) from `[data-ui-switch-control]`, `data-state`
(`checked` or `unchecked`) and `data-size`.

**Example**

```svelte
<Switch name="notifications" value="enabled" bind:checked={enabled}>
	{#snippet label()}Email notifications{/snippet}
	{#snippet description()}Included in your account preferences.{/snippet}
</Switch>
```

**Props:** `SwitchProps`

### SwitchProps

Props of `Switch`: `checked` or `defaultChecked`, never both.

```ts
type SwitchProps = SwitchControlledProps | SwitchDefaultProps;
```

### SwitchControlledProps

`Switch` props with `checked`, for `bind:checked`.

| Member              | Type                                 | Default    | Description                                                                    |
| ------------------- | ------------------------------------ | ---------- | ------------------------------------------------------------------------------ |
| `label`             | `Snippet`                            |            | Visible label of the switch.                                                   |
| `description?`      | `Snippet`                            |            | Optional supporting content, referenced by the input's `aria-describedby`.     |
| `aria-describedby?` | `string`                             |            | Extra description ids, merged with the generated one.                          |
| `size?`             | `SwitchSize`                         | `'medium'` | Scale of the switch, exposed as `data-size` for themes.                        |
| `onchange?`         | `(event: SwitchChangeEvent) => void` |            | Called with the native change event after the bindable state has been updated. |
| `checked?`          | `boolean`                            | `false`    | Bindable checked state. Mutually exclusive with `defaultChecked`.              |
| `defaultChecked?`   | `never`                              |            | Not available with `checked`; use one or the other.                            |

Also takes every member of `SwitchBaseProps`.

### SwitchChangeEvent

The native change event of a `Switch`, with its input as `currentTarget`.

| Member          | Type                  | Default | Description                                                                                                                                                                                                            |
| --------------- | --------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `currentTarget` | `EventTarget \| null` |         | The **`currentTarget`** read-only property of the Event interface identifies the element to which the event handler has been attached. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Event/currentTarget) |

Also takes every member of `Event`.

### SwitchBaseProps

Props shared by both ways of holding the checked state.

| Member              | Type                                 | Default    | Description                                                                    |
| ------------------- | ------------------------------------ | ---------- | ------------------------------------------------------------------------------ |
| `label`             | `Snippet`                            |            | Visible label of the switch.                                                   |
| `description?`      | `Snippet`                            |            | Optional supporting content, referenced by the input's `aria-describedby`.     |
| `aria-describedby?` | `string`                             |            | Extra description ids, merged with the generated one.                          |
| `size?`             | `SwitchSize`                         | `'medium'` | Scale of the switch, exposed as `data-size` for themes.                        |
| `onchange?`         | `(event: SwitchChangeEvent) => void` |            | Called with the native change event after the bindable state has been updated. |

Also takes every member of `Omit< HTMLInputAttributes, \| 'type' \| 'role' \| 'children' \| 'size' \| 'checked' \| 'defaultChecked' \| 'onchange' \| 'aria-describedby' >`.

### SwitchSize

How large a `Switch` is drawn, exposed as its `data-size`.

```ts
type SwitchSize = 'small' | 'medium' | 'large';
```

### SwitchDefaultProps

`Switch` props with `defaultChecked`, for a switch that keeps its own state.

| Member              | Type                                 | Default    | Description                                                                    |
| ------------------- | ------------------------------------ | ---------- | ------------------------------------------------------------------------------ |
| `label`             | `Snippet`                            |            | Visible label of the switch.                                                   |
| `description?`      | `Snippet`                            |            | Optional supporting content, referenced by the input's `aria-describedby`.     |
| `aria-describedby?` | `string`                             |            | Extra description ids, merged with the generated one.                          |
| `size?`             | `SwitchSize`                         | `'medium'` | Scale of the switch, exposed as `data-size` for themes.                        |
| `onchange?`         | `(event: SwitchChangeEvent) => void` |            | Called with the native change event after the bindable state has been updated. |
| `checked?`          | `never`                              |            | Not available with `defaultChecked`; use one or the other.                     |
| `defaultChecked?`   | `boolean`                            | `false`    | Initial checked state, restored by a native form reset.                        |

Also takes every member of `SwitchBaseProps`.

## Examples

### Default

```svelte
<script>
	import { Switch } from '@tosic/uikit-svelte/switch';
</script>

<Switch name="notifications" value="enabled">
	{#snippet label()}Email notifications{/snippet}
	{#snippet description()}Included in your account preferences.{/snippet}
</Switch>
```

### Sizes

```svelte
<script>
	import { Switch } from '@tosic/uikit-svelte/switch';
</script>

<div class="stack">
	<Switch size="small" defaultChecked>
		{#snippet label()}Small{/snippet}
	</Switch>
	<Switch size="medium" defaultChecked>
		{#snippet label()}Medium{/snippet}
	</Switch>
	<Switch size="large" defaultChecked>
		{#snippet label()}Large{/snippet}
	</Switch>
</div>
```

### Disabled

```svelte
<script>
	import { Switch } from '@tosic/uikit-svelte/switch';
</script>

<Switch disabled defaultChecked>
	{#snippet label()}Managed by your administrator{/snippet}
</Switch>
```
