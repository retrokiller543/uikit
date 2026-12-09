<!--
	@component
	A single native radio or checkbox presented as a card.

	The input owns focus, keyboard interaction, validation, form association, submission and reset.
	Radio cards that share a `name` keep the browser's grouping and arrow keys; the consumer groups
	them, for example in a `<fieldset>` with a `<legend>`. Use `selected` with `bind:selected` for
	observed state, or `defaultSelected` for state the card keeps itself; the two are mutually
	exclusive.

	The `label` names the input and is visually hidden: it should contain the visible heading text
	(WCAG 2.5.3 label in name) and no interactive content. With `selectionTarget="surface"` (the
	default) the native input stays visible and the `<label>` is stretched over the card, so the whole
	card toggles it and by pointer only `actions` is clickable as its own control; put buttons and
	links there, never in the other parts. With `selectionTarget="control"` the input stays in flow
	as a visible checkbox or radio and only it toggles the choice. A `disabledReason` stays visible
	and is referenced by the input's `aria-describedby`.

	`onchange` is called for the user's own change of this card. It is not called when another radio
	of the same name unchecks this card, although `selected` and `data-selected` still update.
	`data-disabled` follows the `disabled` prop only: a `<fieldset disabled>` disables the input
	natively without setting it, so a theme should also match `:has(> [data-ui-option-card-control]:disabled)`.

	The consumer's `class` is applied to the root element; every other attribute goes to the input.
	`variant` and `size` go to the inner card.

	Structural CSS only: the stretched label, the layering of `actions` and the visually hidden
	label text. A theme draws everything else from `[data-ui-option-card]`, its parts, `data-type`,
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
	import CardBody from '../card/CardBody.svelte';
	import CardFooter from '../card/CardFooter.svelte';
	import CardHeader from '../card/CardHeader.svelte';
	import { announceSelection, syncSelection } from './radio-sync.js';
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
	function handleChange(event: OptionCardChangeEvent): void {
		selected = event.currentTarget.checked;
		onchange?.(event);
	}
	const sync = syncSelection((value) => (selected = value));
	let input: HTMLInputElement | undefined = $state();

	// Setting a radio from code makes the browser uncheck its siblings without telling them.
	$effect(() => {
		if (type === 'radio' && selected) announceSelection(input!);
	});
</script>

<div
	class={className}
	data-ui-option-card
	data-type={type}
	data-selection-target={selectionTarget}
	data-selected={selected || undefined}
	data-disabled={inputProps.disabled || undefined}
>
	<input
		{...inputProps}
		id={controlId}
		{type}
		checked={selected}
		defaultChecked={initialSelected}
		aria-describedby={describedBy}
		data-ui-option-card-control
		onchange={handleChange}
		bind:this={input}
		{@attach sync}
	/>

	<div data-ui-card data-variant={variant} data-size={size}>
		{#if media}<div data-ui-card-media>{@render media()}</div>{/if}
		{#if header}<CardHeader>{@render header()}</CardHeader>{/if}
		<CardBody>{@render body()}</CardBody>
		{#if footer}<CardFooter>{@render footer()}</CardFooter>{/if}
	</div>
	<label for={controlId} data-ui-option-card-label>
		<span data-ui-option-card-label-text>{@render label()}</span>
	</label>
	{#if disabledReason}
		<span id={reasonId} data-ui-option-card-disabled-reason>{@render disabledReason()}</span>
	{/if}
	{#if actions}<div data-ui-option-card-actions>{@render actions()}</div>{/if}
</div>
