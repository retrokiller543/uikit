<!--
	@component
	A labelled native checkbox with bindable `checked` and `indeterminate` state.

	The input owns focus, keyboard interaction, validation, form association, submission and reset.
	Use `checked` with `bind:checked` for observed state, or `defaultChecked` for state the
	checkbox keeps itself; the two are mutually exclusive. Without a `label`, name the control with
	`aria-label` or `aria-labelledby`.

	The consumer's `class` is applied to the root element; every other attribute goes to the input.

	The component ships no CSS. A theme styles `[data-ui-checkbox]`, its parts and `data-state`
	(`checked`, `unchecked` or `indeterminate`).

	@example
	```svelte
	<Checkbox name="terms" value="accepted" bind:checked required>
		{#snippet label()}Accept the terms{/snippet}
		{#snippet description()}Required before the account can be created.{/snippet}
	</Checkbox>
	```
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import type { CheckboxProps } from './types.js';

	const uid = $props.id();
	const generatedId = `ui-checkbox-${uid}`;

	let {
		label,
		description,
		defaultChecked,
		checked = $bindable(defaultChecked ?? false),
		indeterminate = $bindable(false),
		onchange,
		class: className,
		'aria-describedby': ariaDescribedby,
		...inputProps
	}: CheckboxProps = $props();

	const initialChecked = untrack(() => checked);
	const controlId = $derived(inputProps.id ?? `${generatedId}-control`);
	const descriptionId = $derived(description ? `${generatedId}-description` : undefined);
	const describedBy = $derived(
		[ariaDescribedby, descriptionId].filter((id): id is string => Boolean(id)).join(' ') ||
			undefined
	);
</script>

<div
	class={className}
	data-ui-checkbox
	data-state={indeterminate ? 'indeterminate' : checked ? 'checked' : 'unchecked'}
	data-disabled={inputProps.disabled || undefined}
>
	<input
		{...inputProps}
		id={controlId}
		type="checkbox"
		bind:checked
		defaultChecked={initialChecked}
		bind:indeterminate
		aria-describedby={describedBy}
		data-ui-checkbox-control
		{onchange}
	/>

	{#if label}
		<label for={controlId} data-ui-checkbox-label>{@render label()}</label>
	{/if}
	{#if description}
		<span id={descriptionId} data-ui-checkbox-description>
			{@render description()}
		</span>
	{/if}
</div>
