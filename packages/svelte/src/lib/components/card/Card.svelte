<!--
	@component
	A neutral surface for grouping related content. It imposes no article or landmark semantics: add a
	`role` and an accessible name when a particular card is independently meaningful.

	Give it `body` and optional `header`, `footer` and `media` snippets and it renders each in its part
	in order, or give it `children` and compose `CardHeader`, `CardBody`, `CardFooter` or anything
	else by hand. The two modes are exclusive.

	With `href` the card is a link: a real `<a>` is stretched over the card as a sibling of the
	content, named by the `label` snippet, so there is no nested interactive content. Put independent
	buttons and links in `actions`; they sit above the anchor and stay reachable. The stretched link
	covers the header, body, footer and media, so by pointer only `actions` is clickable as its own
	control: put interactive content there, never in the other parts. The `label` should contain the
	visible heading text so the accessible name matches what sighted users read (WCAG 2.5.3, label in
	name). A linked card has no disabled state.

	Structural CSS only: the stretched anchor, the layering of `actions` and the visually hidden
	label. A theme draws the surface from `[data-ui-card]`, `data-variant` and `data-size`.

	@example
	```svelte
	<Card variant="outlined" size="medium" href="/accounts/everyday">
		{#snippet label()}Open Everyday account{/snippet}
		{#snippet header()}<h2>Everyday account</h2>{/snippet}
		{#snippet body()}Available balance: $12,480.32{/snippet}
		{#snippet actions()}<button type="button">More actions</button>{/snippet}
	</Card>
	```
-->
<script lang="ts">
	import '@tosic/uikit-core/structure/card.css';
	import CardBody from './CardBody.svelte';
	import CardFooter from './CardFooter.svelte';
	import CardHeader from './CardHeader.svelte';
	import type { CardProps } from './types.js';

	let {
		children,
		header,
		body,
		footer,
		media,
		href,
		label,
		actions,
		download,
		hreflang,
		ping,
		referrerpolicy,
		rel,
		target,
		type,
		variant = 'outlined',
		size = 'medium',
		...rest
	}: CardProps = $props();
</script>

<div
	{...rest}
	data-ui-card
	data-variant={variant}
	data-size={size}
	data-linked={href !== undefined || undefined}
>
	{#if body}
		{#if media}<div data-ui-card-media>{@render media()}</div>{/if}
		{#if header}<CardHeader>{@render header()}</CardHeader>{/if}
		<CardBody>{@render body()}</CardBody>
		{#if footer}<CardFooter>{@render footer()}</CardFooter>{/if}
	{:else}
		{@render children!()}
	{/if}

	{#if href !== undefined}
		<a {href} {download} {hreflang} {ping} {referrerpolicy} {rel} {target} {type} data-ui-card-link>
			<span data-ui-card-link-label>{@render label!()}</span>
		</a>
		{#if actions}<div data-ui-card-actions>{@render actions()}</div>{/if}
	{/if}
</div>
