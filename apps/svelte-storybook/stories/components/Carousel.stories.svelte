<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Carousel } from '@tosic/uikit-svelte/carousel';

	const { Story } = defineMeta({
		title: 'Components/Carousel',
		component: Carousel,
		tags: ['autodocs']
	});

	/** An inline SVG picture, so the stories need no network. */
	const picture = (from: string, to: string, label: string) =>
		`data:image/svg+xml,${encodeURIComponent(
			`<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="960" height="540" fill="url(#g)"/><text x="480" y="290" font-family="sans-serif" font-size="64" fill="white" text-anchor="middle">${label}</text></svg>`
		)}`;

	const photos = [
		{
			id: 'harbor',
			src: picture('#0b7a80', '#14202b', 'Harbor'),
			alt: 'Teal gradient labelled Harbor',
			caption: 'Harbor at dawn',
			width: 960,
			height: 540
		},
		{
			id: 'cliffs',
			src: picture('#7a4b0b', '#14202b', 'Cliffs'),
			alt: 'Amber gradient labelled Cliffs',
			caption: 'Cliffs over the sea',
			width: 960,
			height: 540
		},
		{
			id: 'forest',
			src: picture('#2f7a0b', '#14202b', 'Forest'),
			alt: 'Green gradient labelled Forest',
			caption: 'A path through the forest',
			width: 960,
			height: 540
		}
	];
</script>

<script lang="ts">
	let value = $state('cliffs');
	let events = $state<string[]>([]);
	let removable = $state([...photos]);
</script>

<Story name="Default" asChild>
	<div class="frame">
		<Carousel items={photos} aria-label="Destinations" bind:value />
		<p>value: {value}</p>
	</div>
</Story>

<Story name="Loop" asChild>
	<div class="frame">
		<Carousel items={photos} aria-label="Destinations" loop />
	</div>
</Story>

<Story name="Item snippet" asChild>
	<div class="frame">
		<Carousel items={photos} aria-label="Destinations">
			{#snippet item(photo, state)}
				<div class="custom">
					<img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} />
					<p>{photo.caption} ({state.index + 1}/{state.count})</p>
				</div>
			{/snippet}
		</Carousel>
	</div>
</Story>

<Story name="Without controls or indicators" asChild>
	<div class="frame">
		<Carousel items={photos} aria-label="Destinations" controls={false} indicators={false} />
		<p>Scroll, swipe or use the arrow keys.</p>
	</div>
</Story>

<Story name="Change events" asChild>
	<div class="frame">
		<Carousel
			items={removable}
			aria-label="Destinations"
			onchange={({ value, source }) => (events = [`${source}: ${value}`, ...events])}
		/>
		<button type="button" onclick={() => (removable = removable.slice(1))}>Remove first</button>
		<ul>
			{#each events as event, index (index)}<li>{event}</li>{/each}
		</ul>
	</div>
</Story>

<Story name="Translated labels" asChild>
	<div class="frame">
		<Carousel
			items={photos}
			aria-label="Destinations"
			labels={{
				previous: 'Föregående',
				next: 'Nästa',
				indicators: 'Välj bild',
				slide: (index, count) => `Bild ${index + 1} av ${count}`,
				status: (index, count) => `Bild ${index + 1} av ${count}`
			}}
		/>
	</div>
</Story>

<Story name="Right to left" asChild>
	<div class="frame" dir="rtl">
		<Carousel items={photos} aria-label="Destinations" />
	</div>
</Story>

<style>
	.frame {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		width: min(560px, 90vw);
	}

	.custom {
		display: grid;
		place-items: center;
		gap: var(--space-2);
		padding: var(--space-4);
	}

	.custom img {
		max-width: 60%;
		height: auto;
	}

	p,
	ul {
		margin: 0;
	}
</style>
