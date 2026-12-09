<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Sheet, type SheetSide, type SheetSize } from '@tosic/uikit-svelte/sheet';

	const { Story } = defineMeta({
		title: 'Components/Sheet',
		component: Sheet,
		tags: ['autodocs']
	});

	const sides: SheetSide[] = ['start', 'end', 'top', 'bottom'];
	const sizes: SheetSize[] = ['small', 'medium', 'large'];
</script>

<script lang="ts">
	let open = $state(false);
</script>

{#snippet filtersBody()}
	<label>Account <input value="Everyday account" /></label>
{/snippet}

{#snippet sizeBody()}The extent across the side is a preset.{/snippet}

<Story name="Sides" asChild>
	{#each sides as side (side)}
		<Sheet {side} title="{side} sheet">
			{#snippet trigger({ attachment })}
				<button type="button" {@attach attachment}>{side}</button>
			{/snippet}
			{#snippet description()}Attached to the {side} edge.{/snippet}
			{#snippet body()}
				<p>Start and end follow the writing direction.</p>
			{/snippet}
		</Sheet>
	{/each}
</Story>

<Story name="Sizes" asChild>
	{#each sizes as size (size)}
		<Sheet {size} title="{size} sheet" body={sizeBody}>
			{#snippet trigger({ attachment })}
				<button type="button" {@attach attachment}>{size}</button>
			{/snippet}
		</Sheet>
	{/each}
</Story>

<Story name="Controlled with bind:open" asChild>
	<button type="button" onclick={() => (open = true)}>Open filters</button>
	<p>open: {open}</p>
	<Sheet bind:open side="start" title="Filters" body={filtersBody}>
		{#snippet footer({ close })}
			<button type="button" onclick={() => close('cancel')}>Cancel</button>
			<button type="button" onclick={() => close('apply')}>Apply</button>
		{/snippet}
	</Sheet>
</Story>
