# Carousel

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/carousel`, `@tosic/uikit-svelte`.

## API

### Carousel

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

**Example**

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

**Props:** `CarouselProps`

### CarouselProps<Item extends CarouselItem = CarouselItem>

Props of `Carousel`: `items` is the data, an accessible name is required, and `value` is
bound or `defaultValue` set, not both. `class` and every other attribute go to the root element.

```ts
type CarouselProps<Item extends CarouselItem = CarouselItem> =
	CarouselControlledProps<Item> | CarouselDefaultProps<Item>;
```

### CarouselItem

One slide of a `Carousel`: an image. Extra members are kept and reach the snippets and `onchange`.

| Member      | Type                            | Default                                              | Description                                                                                    |
| ----------- | ------------------------------- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `id`        | `string`                        |                                                      | Identity of the slide: the selection holds it and it keys the rendering. Non-empty and unique. |
| `src`       | `string`                        |                                                      | Image URL.                                                                                     |
| `alt`       | `string`                        |                                                      | Text alternative of the image. Use an empty string only for a decorative image.                |
| `caption?`  | `string`                        |                                                      | Visible caption under the image.                                                               |
| `width?`    | `number`                        |                                                      | Intrinsic image width, which reserves layout space.                                            |
| `height?`   | `number`                        |                                                      | Intrinsic image height, which reserves layout space.                                           |
| `srcset?`   | `string`                        |                                                      | Responsive image candidates.                                                                   |
| `sizes?`    | `string`                        |                                                      | Slot sizes the `srcset` candidates are chosen for.                                             |
| `loading?`  | `HTMLImgAttributes['loading']`  | `'eager' for the first slide, 'lazy' for the others` | Native loading strategy.                                                                       |
| `decoding?` | `HTMLImgAttributes['decoding']` | `'async'`                                            | Native decoding strategy.                                                                      |

### CarouselControlledProps<Item extends CarouselItem = CarouselItem>

`Carousel` props with a bindable `value`.

| Member          | Type                  | Default          | Description                          |
| --------------- | --------------------- | ---------------- | ------------------------------------ |
| `value?`        | `NoInfer<Item['id']>` | `the first item` | Bindable id of the selected item.    |
| `defaultValue?` | `never`               |                  | Not available when `value` is bound. |

Takes exactly one alternative of `CarouselBaseProps<Item>`.

### CarouselSource<Item extends CarouselItem>

The data a `Carousel` renders.

| Member  | Type              | Default | Description                                                                            |
| ------- | ----------------- | ------- | -------------------------------------------------------------------------------------- |
| `items` | `readonly Item[]` |         | The slides, in order. Each id must be non-empty and unique; Carousel throws otherwise. |

### CarouselTemplates<Item extends CarouselItem>

How a `Carousel` lets a consumer customize its presentation.

| Member  | Type                                             | Default | Description                                                          |
| ------- | ------------------------------------------------ | ------- | -------------------------------------------------------------------- |
| `item?` | `Snippet<[Item, CarouselItemState<Item['id']>]>` |         | Renders a slide's content in place of the default image and caption. |

### CarouselItemState<Id extends string = string>

What the `item` snippet receives about the slide it renders.

| Member     | Type      | Default | Description                            |
| ---------- | --------- | ------- | -------------------------------------- |
| `id`       | `Id`      |         | Id of the item.                        |
| `index`    | `number`  |         | Position of the item in `items`.       |
| `count`    | `number`  |         | Number of items.                       |
| `selected` | `boolean` |         | Whether the slide is the selected one. |

### CarouselLabels

The user-facing strings of a `Carousel`.

| Member       | Type                                       | Default            | Description                                                                    |
| ------------ | ------------------------------------------ | ------------------ | ------------------------------------------------------------------------------ |
| `previous`   | `string`                                   | `'Previous slide'` | Text of the previous button.                                                   |
| `next`       | `string`                                   | `'Next slide'`     | Text of the next button.                                                       |
| `indicators` | `string`                                   | `'Choose slide'`   | Name of the group of indicator buttons.                                        |
| `slide`      | `(index: number, count: number) => string` | `'Slide 1 of 3'`   | Name of a slide and of its indicator, from its zero-based index and the count. |
| `status`     | `(index: number, count: number) => string` | `'Slide 1 of 3'`   | Text of the polite status after the selection changes.                         |

### CarouselChangeEvent<Item extends CarouselItem = CarouselItem>

Passed to `onchange` when the selection changes by the user or because `items` changed.

| Member           | Type                      | Default | Description                                                                        |
| ---------------- | ------------------------- | ------- | ---------------------------------------------------------------------------------- |
| `value`          | `Item['id']`              |         | Id of the newly selected item.                                                     |
| `previousValue`  | `Item['id'] \| undefined` |         | Id of the item selected before, if any. For source `items` it is the removed item. |
| `index`          | `number`                  |         | Position of the newly selected item.                                               |
| `source`         | `CarouselChangeSource`    |         | What changed the selection.                                                        |
| `originalEvent?` | `Event`                   |         | The browser event behind a user change; absent for source `items`.                 |
| `item`           | `Item`                    |         | The newly selected item.                                                           |
| `previousItem`   | `Item \| undefined`       |         | The item selected before, if any.                                                  |

### CarouselChangeSource

What changed the selection. `scroll` is the user scrolling, `items` a removal of the selected item.

```ts
type CarouselChangeSource = 'previous' | 'next' | 'indicator' | 'keyboard' | 'scroll' | 'items';
```

### CarouselBaseProps<Item extends CarouselItem>

Props every `Carousel` takes, however its selection is held.

| Member        | Type                                                  | Default | Description                                                                                                     |
| ------------- | ----------------------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------- |
| `loop?`       | `boolean`                                             | `false` | Lets previous and next wrap at the ends.                                                                        |
| `controls?`   | `boolean`                                             | `true`  | Shows the previous and next buttons.                                                                            |
| `indicators?` | `boolean`                                             | `true`  | Shows one indicator button per slide.                                                                           |
| `labels?`     | `Partial<CarouselLabels>`                             |         | The strings the carousel renders; give the ones to change.                                                      |
| `onchange?`   | `(event: CarouselChangeEvent<NoInfer<Item>>) => void` |         | Called when the selection changes by the user or because `items` changed, not when `value` is set from outside. |

Also takes every `HTMLAttributes<HTMLDivElement>` member except `children`, `onchange`, `role`, `aria-roledescription`, `aria-label`, `aria-labelledby` and every member of `DataDrivenAuthoring<CarouselSource<Item>, CarouselTemplates<Item>>`.

Takes exactly one alternative of `AccessibleName`.

### AccessibleName

Exactly one way to name an element: a literal label or a reference to visible text. Giving both,
or neither, is a type error.

Exactly one of these alternatives applies.

**Alternative 1**

| Member             | Type     | Default | Description                                |
| ------------------ | -------- | ------- | ------------------------------------------ |
| `aria-label`       | `string` |         | Accessible name announced for the element. |
| `aria-labelledby?` | `never`  |         | Not allowed together with `aria-label`.    |

**Alternative 2**

| Member            | Type     | Default | Description                                          |
| ----------------- | -------- | ------- | ---------------------------------------------------- |
| `aria-label?`     | `never`  |         | Not allowed together with `aria-labelledby`.         |
| `aria-labelledby` | `string` |         | ID reference to visible text that names the element. |

### DataDrivenAuthoring<Source extends object, Templates extends object = object>

Data owns collection structure; optional snippets customize its presentation.

```ts
type DataDrivenAuthoring<Source extends object, Templates extends object = object> = Source &
	Templates & {
		children?: never;
	};
```

### CarouselDefaultProps<Item extends CarouselItem = CarouselItem>

`Carousel` props with an initial `defaultValue`.

| Member          | Type                  | Default          | Description                                                   |
| --------------- | --------------------- | ---------------- | ------------------------------------------------------------- |
| `value?`        | `never`               |                  | Not available when `defaultValue` sets the initial selection. |
| `defaultValue?` | `NoInfer<Item['id']>` | `the first item` | Id of the item selected first.                                |

Takes exactly one alternative of `CarouselBaseProps<Item>`.

## Examples

### Default

```svelte
<script module lang="ts">
	import { Carousel } from '@tosic/uikit-svelte/carousel';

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
</script>

<div class="frame">
	<Carousel items={photos} aria-label="Destinations" bind:value />
	<p>value: {value}</p>
</div>
```

### Loop

```svelte
<script lang="ts">
	import { Carousel } from '@tosic/uikit-svelte/carousel';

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

<div class="frame">
	<Carousel items={photos} aria-label="Destinations" loop />
</div>
```

### Item snippet

```svelte
<script lang="ts">
	import { Carousel } from '@tosic/uikit-svelte/carousel';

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
```

### Without controls or indicators

```svelte
<script lang="ts">
	import { Carousel } from '@tosic/uikit-svelte/carousel';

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

<div class="frame">
	<Carousel items={photos} aria-label="Destinations" controls={false} indicators={false} />
	<p>Scroll, swipe or use the arrow keys.</p>
</div>
```

### Change events

```svelte
<script module lang="ts">
	import { Carousel } from '@tosic/uikit-svelte/carousel';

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
	let events = $state<string[]>([]);
	let removable = $state([...photos]);
</script>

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
```

### Translated labels

```svelte
<script lang="ts">
	import { Carousel } from '@tosic/uikit-svelte/carousel';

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
```

### Right to left

```svelte
<script lang="ts">
	import { Carousel } from '@tosic/uikit-svelte/carousel';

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

<div class="frame" dir="rtl">
	<Carousel items={photos} aria-label="Destinations" />
</div>
```
