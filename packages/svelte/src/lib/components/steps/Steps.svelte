<!--
	@component
	A progress list: a native `<ol>` with one `<li>` per step, showing where each stands. Give
	`steps` (`{ id, label, description?, status }`) for the complete UI. Steps only presents: it
	does not choose the current step or change a status.

	The statuses are `complete`, `current`, `upcoming`, `blocked`, `invalid` and `optional`. Each
	step shows its status as visible text, so the state never rests on colour alone; pass
	`statusLabels` to replace the English texts, as a complete set. The current step carries
	`aria-current="step"`, and every step `aria-posinset` and `aria-setsize`. Ids must be non-empty
	and unique and at most one step may be `current`; Steps throws otherwise.

	A step with `selectable: true` renders its content as a `<button type="button">` that calls
	`onselect` with its id, so a flow can let the user go back to it; `onselect` is then required.
	The rest render text.

	The `step` snippet replaces a step's label and description and receives the step and
	`{ index, count, number, statusLabel }`. Steps keeps the list item, the marker, the status text
	and `aria-current`.

	The component ships no CSS. A theme styles `[data-ui-steps]` with `data-orientation`, its
	`[data-ui-steps-item]` with `data-status`, and the item's `marker` (the `aria-hidden` number),
	`content` (the button or text), `label`, `description` and `status` parts.

	@example
	```svelte
	<Steps
		aria-label="Order progress"
		steps={[
			{ id: 'placed', label: 'Placed', status: 'complete' },
			{ id: 'packed', label: 'Packed', status: 'current' },
			{ id: 'shipped', label: 'Shipped', status: 'upcoming' }
		]}
	/>
	```
-->
<script lang="ts" generics="Item extends StepsItem">
	import type { StepsItem, StepsItemState, StepsProps } from './types.js';
	import { defaultStatusLabels, validateSteps } from './validate.js';

	let {
		steps,
		step,
		statusLabels = defaultStatusLabels,
		orientation = 'horizontal',
		onselect,
		...rest
	}: StepsProps<Item> = $props();

	const items = $derived.by(() => {
		if (!onselect && steps.some((entry) => entry.selectable)) {
			throw new Error('Steps needs onselect when a step is selectable.');
		}

		return validateSteps(steps);
	});

	function itemState(entry: Item, index: number): StepsItemState {
		return {
			index,
			count: items.length,
			number: index + 1,
			statusLabel: statusLabels[entry.status]
		};
	}
</script>

{#snippet content(entry: Item, index: number)}
	{#if step}
		{@render step(entry, itemState(entry, index))}
	{:else}
		<span data-ui-steps-label>{entry.label}</span>
		{#if entry.description}<span data-ui-steps-description>{entry.description}</span>{/if}
	{/if}
{/snippet}

<ol {...rest} data-ui-steps data-orientation={orientation}>
	{#each items as entry, index (entry.id)}
		<li
			aria-current={entry.status === 'current' ? 'step' : undefined}
			aria-posinset={index + 1}
			aria-setsize={items.length}
			data-ui-steps-item
			data-status={entry.status}
		>
			<span aria-hidden="true" data-ui-steps-marker>{index + 1}</span>
			{#if entry.selectable}
				<button type="button" data-ui-steps-content onclick={() => onselect?.(entry.id)}>
					{@render content(entry, index)}
				</button>
			{:else}
				<span data-ui-steps-content>{@render content(entry, index)}</span>
			{/if}
			<span data-ui-steps-status>{statusLabels[entry.status]}</span>
		</li>
	{/each}
</ol>
