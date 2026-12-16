<!--
	@component
	A native `<input>` that keeps every attribute, handler, attachment and the browser's form
	submission, and adds `bind:value`, `bind:checked` and `bind:files`. A `number` or `range` input
	binds a number (`undefined` while empty or not yet a number, such as a lone `-`, which stays in
	the field). SvelteKit remote form field props from `.as(...)` can be spread onto it. A native
	form reset updates the bound values too. Inside a Field, spread the `control` props last.

	The component ships no CSS. A theme styles `[data-ui-input]`.

	@example
	```svelte
	<Input type="email" name="email" bind:value={email} />
	```
-->
<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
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

	let text: string | undefined;
	let settled: typeof value;
	let last: typeof value;

	// "-" reads back as '' and "1." as 1, so writing the bound number to the element would erase what
	// the user is typing. While the typed number text still equals the bound value (a numeric string
	// too), it is shown as typed. So is text that reads back '' while the binding holds a value it
	// settled on after the last edit, such as the 0 an undefined was turned into: nothing is written.
	// Only number and range inputs keep `text`; an untouched input has none, so an undefined value
	// writes nothing and `defaultValue` and a form reset keep working.
	const shown = $derived.by(() => {
		if (text && value !== '' && +text == value) return (last = text);

		if (text === '' && value !== undefined && value === settled) return last;

		settled = undefined;

		return (last = value ?? (text && ''));
	});

	function update(element: HTMLInputElement): void {
		if (/checkbox|radio/.test(element.type)) {
			checked = element.checked;
		} else if (element.type === 'file') {
			files = element.files;
		} else if (/number|range/.test(element.type)) {
			const typed = element.value ? +element.value : undefined;

			text = element.value;
			value = typed;

			if (text && value != typed) element.value = text = String(value ?? '');

			settled = value;
		} else {
			text = undefined;
			value = element.value;
		}
	}

	// A native form reset fires no input or change event, so re-read the element once the browser
	// has restored it. Resolving `element.form` per event follows a changed `form` attribute.
	const syncReset: Attachment<HTMLInputElement> = (element) => {
		const reset = (event: Event) => {
			if (event.target === element.form) setTimeout(() => update(element));
		};

		document.addEventListener('reset', reset);

		return () => document.removeEventListener('reset', reset);
	};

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
	{@attach syncReset}
	{type}
	value={shown}
	{checked}
	{files}
	oninput={handleInput}
	onchange={handleChange}
	data-ui-input
/>
