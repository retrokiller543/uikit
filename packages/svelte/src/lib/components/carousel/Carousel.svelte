<!--
	@component
	An image carousel rendered from `items`: a `role="region"` with `aria-roledescription="carousel"`
	holding a scroll-snap viewport of slides, previous and next buttons, one indicator button per
	slide and a polite status. It never advances on its own. The required accessible name is
	`aria-label` or `aria-labelledby`. Item ids must be non-empty and unique and an unknown `value`
	is an error; Carousel throws for both.

	The viewport is in the tab order, so a keyboard user can focus and scroll it even when the slides
	hold nothing focusable.

	Each slide is a `role="group"` with `aria-roledescription="slide"`, named `labels.slide`, and the
	selected one carries `aria-current`. By default a slide is an `<img>`, eager for the first slide
	and lazy for the rest, with a `figcaption` for an item's `caption`; the `item` snippet renders a
	slide's content instead and receives the item and its `{ id, index, count, selected }`.

	Bind `value` to observe or drive the selected id, or set `defaultValue`; the two are mutually
	exclusive. The first item is selected otherwise. The previous and next buttons stop at the ends
	unless `loop` is set. With focus inside the carousel, ArrowLeft and ArrowRight move one slide
	(swapped when the viewport is right to left) and Home and End go to the ends; keys typed in an
	editable control in a slide are left alone. Touch and trackpad scrolling selects the slide it
	comes to rest on. `onchange` receives the new and previous id and item, the index, and the
	`source`: `previous`, `next`, `indicator`, `keyboard`, `scroll`, or `items`. It does not run when
	`value` is set from outside. When `items` changes and the selected item is gone, the selection
	moves to the item now at its index (the nearest one) with source `items`.

	`controls` and `indicators` switch the buttons off, and `labels` replaces any of the strings.
	The previous and next buttons contain text, which a theme may hide in favour of an icon.

	The consumer's `class` and every other attribute go to the root. The component ships structural
	CSS only: the scroll-snap viewport, the row of slides and the visually hidden status. A theme
	styles `[data-ui-carousel]` with `data-slide-count` and `data-selected-value`, its `viewport`,
	`track`, `slide`, `figure`, `image`, `caption`, `previous`, `next`, `indicators`, `indicator` and
	`status` parts, and `data-selected` on a slide or indicator.

	@example
	```svelte
	<script lang="ts">
		import { Carousel } from '@tosic/uikit-svelte/carousel';

		const photos = [
			{ id: 'harbor', src: '/harbor.webp', alt: 'Boats in a harbor', caption: 'Harbor' },
			{ id: 'cliffs', src: '/cliffs.webp', alt: 'Cliffs over the sea', caption: 'Cliffs' }
		];
		let value = $state('harbor');
	</script>

	<Carousel items={photos} aria-label="Destinations" bind:value loop />
	```
-->
<script lang="ts" generics="Item extends CarouselItem">
	import { untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { announcementAttributes } from '../../utils/feedback.js';
	import { CarouselModel } from './carousel-model.svelte.js';
	import { CarouselScroll } from './carousel-scroll.svelte.js';
	import './carousel.css';
	import type { CarouselItem, CarouselLabels, CarouselProps } from './types.js';

	const defaultLabels: CarouselLabels = {
		previous: 'Previous slide',
		next: 'Next slide',
		indicators: 'Choose slide',
		slide: (index, count) => `Slide ${index + 1} of ${count}`,
		status: (index, count) => `Slide ${index + 1} of ${count}`
	};
	const editable =
		'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="slider"], [role="spinbutton"], [role="textbox"]';

	let {
		items,
		item,
		defaultValue,
		value = $bindable(),
		loop = false,
		controls = true,
		indicators = true,
		labels,
		onchange,
		...rest
	}: CarouselProps<Item> = $props();

	// `$bindable(defaultValue)` would reject a parent that binds `undefined` while there are no items.
	const initialValue = untrack(() => defaultValue);
	if (initialValue !== undefined) value = initialValue as typeof value;

	const text = $derived({ ...defaultLabels, ...labels });
	const model = new CarouselModel<Item>({
		items: () => items,
		value: () => value,
		loop: () => loop,
		setValue: (id) => (value = id as typeof value),
		onchange: (event) => onchange?.(event)
	});
	const scroll = new CarouselScroll({
		index: () => model.selectedIndex,
		onscroll: (index, event) => model.select(model.ids[index], 'scroll', event)
	});

	// Also tracks `items` and `value`, so a removed or unset selection is replaced before rendering.
	$effect.pre(() => model.settle());

	const keyboard: Attachment<HTMLElement> = (root) => {
		const onkeydown = (event: KeyboardEvent) => {
			if (event.target instanceof Element && event.target.closest(editable)) return;

			const viewport = root.querySelector('[data-ui-carousel-viewport]');
			const rtl = viewport ? getComputedStyle(viewport).direction === 'rtl' : false;
			const back = rtl ? 'ArrowRight' : 'ArrowLeft';
			const forward = rtl ? 'ArrowLeft' : 'ArrowRight';

			if (event.key === back) model.move(-1, 'keyboard', event);
			else if (event.key === forward) model.move(1, 'keyboard', event);
			else if (event.key === 'Home') model.edge(-1, 'keyboard', event);
			else if (event.key === 'End') model.edge(1, 'keyboard', event);
			else return;

			event.preventDefault();
		};

		root.addEventListener('keydown', onkeydown);

		return () => root.removeEventListener('keydown', onkeydown);
	};
</script>

<div
	{...rest}
	role="region"
	aria-roledescription="carousel"
	data-ui-carousel
	data-slide-count={model.ids.length}
	data-selected-value={model.selected}
	{@attach keyboard}
>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex: a scrollable region needs keyboard access -->
	<div tabindex="0" data-ui-carousel-viewport {@attach scroll.listen} {@attach scroll.follow}>
		<div data-ui-carousel-track>
			{#each model.items as slide, index (slide.id)}
				{@const selected = model.selected === slide.id}
				<div
					role="group"
					aria-roledescription="slide"
					aria-label={text.slide(index, model.ids.length)}
					aria-current={selected ? 'true' : undefined}
					data-ui-carousel-slide
					data-selected={selected || undefined}
				>
					{#if item}
						{@render item(slide, { id: slide.id, index, count: model.ids.length, selected })}
					{:else}
						<figure data-ui-carousel-figure>
							<img
								data-ui-carousel-image
								src={slide.src}
								alt={slide.alt}
								width={slide.width}
								height={slide.height}
								srcset={slide.srcset}
								sizes={slide.sizes}
								loading={slide.loading ?? (index === 0 ? 'eager' : 'lazy')}
								decoding={slide.decoding ?? 'async'}
							/>
							{#if slide.caption}
								<figcaption data-ui-carousel-caption>{slide.caption}</figcaption>
							{/if}
						</figure>
					{/if}
				</div>
			{/each}
		</div>
	</div>

	{#if controls && model.ids.length > 1}
		<button
			type="button"
			data-ui-carousel-previous
			disabled={!model.canPrevious}
			onclick={(event) => model.move(-1, 'previous', event)}
		>
			{text.previous}
		</button>
		<button
			type="button"
			data-ui-carousel-next
			disabled={!model.canNext}
			onclick={(event) => model.move(1, 'next', event)}
		>
			{text.next}
		</button>
	{/if}

	{#if indicators && model.ids.length > 1}
		<div role="group" aria-label={text.indicators} data-ui-carousel-indicators>
			{#each model.ids as id, index (id)}
				{@const selected = model.selected === id}
				<button
					type="button"
					aria-label={text.slide(index, model.ids.length)}
					aria-current={selected ? 'true' : undefined}
					data-ui-carousel-indicator
					data-selected={selected || undefined}
					onclick={(event) => model.select(id, 'indicator', event)}
				></button>
			{/each}
		</div>
	{/if}

	<p data-ui-carousel-status {...announcementAttributes('polite')}>
		{model.selectedIndex >= 0 ? text.status(model.selectedIndex, model.ids.length) : ''}
	</p>
</div>
