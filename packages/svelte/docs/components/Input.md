# Input

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/field`.

## API

### Input

A native `<input>` that keeps every attribute, handler, attachment and the browser's form
submission, and adds `bind:value`, `bind:checked` and `bind:files`. A `number` or `range` input
binds a number (`undefined` while empty or not yet a number, such as a lone `-`, which stays in
the field). SvelteKit remote form field props from `.as(...)` can be spread onto it. A native
form reset updates the bound values too. Inside a Field, spread the `control` props last.

The component ships no CSS. A theme styles `[data-ui-input]`.

**Example**

```svelte
<Input type="email" name="email" bind:value={email} />
```

**Props:** `InputProps`

### InputProps

Props of `Input`: every native input attribute, with `value`, `checked` and `files` bindable.

Also takes every `HTMLInputAttributes` member except `children`.

## Examples

### Input types

```svelte
<script>
	import { Input } from '@tosic/uikit-svelte/field';
</script>

<div class="width">
	<Input type="email" placeholder="name@example.com" aria-label="Email" />
	<Input type="number" value={42} aria-label="Amount" />
	<Input value="Read only" readonly aria-label="Read only" />
</div>
```
