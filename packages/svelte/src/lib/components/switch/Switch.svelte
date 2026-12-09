<!--
	@component
	A labelled on/off switch: a native checkbox input with `role="switch"`, so it keeps focus,
	keyboard, validation, form submission (`name`, `value`) and reset, and its native checkedness is
	what screen readers announce as on or off. Space toggles it; Enter does not. Use `checked` with
	`bind:checked` for observed state, or `defaultChecked` for state the switch keeps itself; the two
	are mutually exclusive.

	A switch inside a `<form>` is reset with it even without a `name`, so an immediate-action switch
	(one whose `onchange` applies a setting at once) belongs outside the form.

	The consumer's `class` is applied to the root element; every other attribute goes to the input.

	The component ships no CSS and no track or thumb element. A theme draws them on the input
	(`appearance: none` with a pseudo-element) from `[data-ui-switch-control]`, `data-state`
	(`checked` or `unchecked`) and `data-size`.

	@example
	```svelte
	<Switch name="notifications" value="enabled" bind:checked={enabled}>
		{#snippet label()}Email notifications{/snippet}
		{#snippet description()}Included in your account preferences.{/snippet}
	</Switch>
	```
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import type { SwitchProps } from './types.js';

	const uid = $props.id();
	const generatedId = `ui-switch-${uid}`;

	let {
		label,
		description,
		defaultChecked,
		checked = $bindable(defaultChecked ?? false),
		size = 'medium',
		onchange,
		class: className,
		'aria-describedby': ariaDescribedby,
		...inputProps
	}: SwitchProps = $props();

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
	data-ui-switch
	data-size={size}
	data-state={checked ? 'checked' : 'unchecked'}
	data-disabled={inputProps.disabled || undefined}
>
	<input
		{...inputProps}
		id={controlId}
		type="checkbox"
		role="switch"
		bind:checked
		defaultChecked={initialChecked}
		aria-describedby={describedBy}
		data-ui-switch-control
		{onchange}
	/>

	<label for={controlId} data-ui-switch-label>{@render label()}</label>
	{#if description}
		<span id={descriptionId} data-ui-switch-description>
			{@render description()}
		</span>
	{/if}
</div>
