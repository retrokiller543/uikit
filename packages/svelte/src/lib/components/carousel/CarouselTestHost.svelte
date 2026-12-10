<script lang="ts">
	import { untrack } from 'svelte';
	import Carousel from './Carousel.svelte';
	import type { CarouselChangeEvent, CarouselItem } from './types.js';

	type Props = {
		/** Bind the value instead of using `defaultValue`. */
		bound?: boolean;
		initialValue?: string;
		loop?: boolean;
		withItem?: boolean;
		dir?: 'ltr' | 'rtl';
		onchange?: (event: CarouselChangeEvent<CarouselItem>) => void;
	};

	const svg = (colour: string) =>
		`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="40" height="20"><rect width="40" height="20" fill="${colour}"/></svg>`)}`;
	const createItems = (): CarouselItem[] => [
		{ id: 'harbor', src: svg('steelblue'), alt: 'Boats in a harbor', caption: 'Harbor' },
		{ id: 'cliffs', src: svg('seagreen'), alt: 'Cliffs over the sea', caption: 'Cliffs' },
		{ id: 'forest', src: svg('darkgreen'), alt: 'A path through a forest' }
	];

	let {
		bound = true,
		initialValue,
		loop = false,
		withItem = false,
		dir = 'ltr',
		onchange
	}: Props = $props();
	let value = $state<string | undefined>(untrack(() => initialValue));
	let items = $state.raw<CarouselItem[]>(createItems());
</script>

{#snippet item(slide: CarouselItem, state: { index: number; count: number; selected: boolean })}
	<article
		data-custom-item={slide.id}
		data-index={state.index}
		data-count={state.count}
		data-selected={state.selected || undefined}
	>
		<input aria-label="Note {slide.id}" />
		<button type="button" aria-label="Pin {slide.id}">Pin</button>
	</article>
{/snippet}

<div {dir} style="width: 300px">
	{#if bound}
		<Carousel
			{items}
			{loop}
			{onchange}
			item={withItem ? item : undefined}
			aria-label="Destinations"
			bind:value
			class="custom"
			data-testid="carousel"
		/>
	{:else}
		<Carousel
			{items}
			{loop}
			{onchange}
			item={withItem ? item : undefined}
			aria-label="Destinations"
			defaultValue={initialValue}
			class="custom"
			data-testid="carousel"
		/>
	{/if}
</div>

<span data-testid="value">{value ?? 'none'}</span>
<button type="button" onclick={() => (items = items.filter((slide) => slide.id !== value))}>
	Remove selected
</button>
<button type="button" onclick={() => (items = items.slice(1))}>Remove first</button>
<button type="button" onclick={() => (items = createItems())}>Load items</button>
<button type="button" onclick={() => (value = 'forest')}>Select forest</button>
