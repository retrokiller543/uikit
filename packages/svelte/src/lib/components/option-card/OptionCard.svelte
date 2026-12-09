<!--
	@component
	A single native radio or checkbox presented as a card.

	The input owns focus, keyboard interaction, validation, form association, submission and reset.
	Radio cards that share a `name` keep the browser's grouping and arrow keys; the consumer groups
	them, for example in a `<fieldset>` with a `<legend>`. Use `selected` with `bind:selected` for
	observed state, or `defaultSelected` for state the card keeps itself; the two are mutually
	exclusive.

	The `label` names the input and is visually hidden: it should contain the visible heading text
	(WCAG 2.5.3) and no interactive content. With `selectionTarget="surface"` (the default) the input
	is stretched over the card, so by pointer only `actions` is clickable as its own control; put
	buttons and links there, never in the other parts. With `selectionTarget="control"` the input
	stays a visible checkbox or radio and only it toggles the choice. A `disabledReason` stays visible
	and is referenced by the input's `aria-describedby`.

	The consumer's `class` is applied to the root element; every other attribute goes to the input.
	`variant` and `size` go to the inner card.

	Structural CSS only: the stretched input, the layering of `actions` and the visually hidden
	label. A theme draws everything else from `[data-ui-option-card]`, its parts, `data-type`,
	`data-selection-target`, `data-selected` and `data-disabled`, and shows focus with
	`:has(:focus-visible)`.

	@example
	```svelte
	<fieldset>
		<legend>Plan</legend>
		<OptionCard type="radio" name="plan" value="annual" defaultSelected>
			{#snippet label()}Annual plan{/snippet}
			{#snippet header()}<h3>Annual plan</h3>{/snippet}
			{#snippet body()}Billed once a year.{/snippet}
		</OptionCard>
	</fieldset>
	```
-->
<script lang="ts">
	import './option-card.css';
	import { untrack } from 'svelte';
	import { Card } from '../card/index.js';
	import { syncRadioSelection } from './radio-sync.js';
	import type { OptionCardChangeEvent, OptionCardProps } from './types.js';

	const uid = $props.id();
	const generatedId = `ui-option-card-${uid}`;

	let {
		type,
		label,
		body,
		media,
		header,
		footer,
		actions,
		disabledReason,
		selectionTarget = 'surface',
		variant = 'outlined',
		size = 'medium',
		defaultSelected,
		selected = $bindable(defaultSelected ?? false),
		onchange,
		class: className,
		'aria-describedby': ariaDescribedby,
		...inputProps
	}: OptionCardProps = $props();

	const initialSelected = untrack(() => selected);
	const controlId = $derived(inputProps.id ?? `${generatedId}-control`);
	const reasonId = $derived(disabledReason ? `${generatedId}-reason` : undefined);
	const describedBy = $derived(
		[ariaDescribedby, reasonId].filter((id): id is string => Boolean(id)).join(' ') || undefined
	);
	function handleRadioChange(event: OptionCardChangeEvent): void {
		selected = event.currentTarget.checked;
		onchange?.(event);
	}
	const syncRadio = syncRadioSelection((value) => (selected = value));
</script>

<div
	class={className}
	data-ui-option-card
	data-type={type}
	data-selection-target={selectionTarget}
	data-selected={selected || undefined}
	data-disabled={inputProps.disabled || undefined}
>
	{#if type === 'checkbox'}
		<input
			{...inputProps}
			id={controlId}
			type="checkbox"
			bind:checked={selected}
			defaultChecked={initialSelected}
			aria-describedby={describedBy}
			data-ui-option-card-control
			{onchange}
		/>
	{:else}
		<input
			{...inputProps}
			id={controlId}
			type="radio"
			checked={selected}
			defaultChecked={initialSelected}
			aria-describedby={describedBy}
			data-ui-option-card-control
			onchange={handleRadioChange}
			{@attach syncRadio}
		/>
	{/if}

	<Card {variant} {size} {media} {header} {body} {footer} />
	<label for={controlId} data-ui-option-card-label>{@render label()}</label>
	{#if disabledReason}
		<span id={reasonId} data-ui-option-card-disabled-reason>{@render disabledReason()}</span>
	{/if}
	{#if actions}<div data-ui-option-card-actions>{@render actions()}</div>{/if}
</div>
