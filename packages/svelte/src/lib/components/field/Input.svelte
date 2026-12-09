<!--
	@component
	A native `<input>` that keeps every attribute, handler, attachment and the browser's form
	submission, and adds `bind:value`, `bind:checked` and `bind:files`. A `number` or `range` input
	binds a number (`undefined` while empty). SvelteKit remote form field props from `.as(...)` can
	be spread onto it. Inside a Field, spread the `control` props last.

	The component ships no CSS. A theme styles `[data-ui-input]`.

	@example
	```svelte
	<Input type="email" name="email" bind:value={email} />
	```
-->
<script lang="ts">
	import type { InputProps } from './types.js';

	let {
		type,
		value = $bindable(),
		checked = $bindable(),
		files = $bindable(),
		oninput,
		onchange,
		...rest
	}: InputProps = $props();

	function update(element: HTMLInputElement): void {
		if (element.type === 'checkbox' || element.type === 'radio') {
			checked = element.checked;
		} else if (element.type === 'file') {
			files = element.files;
		} else if (element.type === 'number' || element.type === 'range') {
			value = element.value === '' ? undefined : element.valueAsNumber;
		} else {
			value = element.value;
		}
	}

	function handleInput(event: Event & { currentTarget: HTMLInputElement }): void {
		update(event.currentTarget);
		oninput?.(event);
	}

	function handleChange(event: Event & { currentTarget: HTMLInputElement }): void {
		update(event.currentTarget);
		onchange?.(event);
	}
</script>

<input
	{...rest}
	{type}
	{value}
	{checked}
	{files}
	oninput={handleInput}
	onchange={handleChange}
	data-ui-input
/>
