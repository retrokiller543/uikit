<!--
	@component
	Decorative loading lines for a heading or a short passage. Use it inside a region carrying the
	`skeleton` attachment when an explicit loading template needs text-shaped geometry; use
	`Skeleton` for non-text surfaces. `lines` is floored and clamped to at least one, and the final
	line takes `lastLineWidth` only when more than one line is rendered.

	Match `width` and `lastLineWidth` to the loaded text. Line height and the gap between lines
	belong to the theme. For generated collection placeholders, place the group inside the single
	top-level element of a direct `<template data-ui-skeleton-template>` and set
	`placeholderHeight` to the loaded row height.

	The group takes no children and no real copy; place several groups or blocks as siblings
	instead. It and its lines are always `aria-hidden`, so expose the loading state on the attached
	container. `class` and other attributes go to the root `<span>`.

	@example
	```svelte
	<SkeletonLines lines={2} width="72%" lastLineWidth="84%" />
	```
-->
<script lang="ts">
	import './skeleton.css';
	import Skeleton from './Skeleton.svelte';
	import type { SkeletonLinesProps } from './types.js';

	let { lines = 1, width, lastLineWidth = '68%', ...rest }: SkeletonLinesProps = $props();

	const count = $derived(Math.max(1, Math.floor(lines)));
	const indexes = $derived(Array.from({ length: count }, (_, index) => index));
</script>

<!-- The data-ui-* attributes are written as empty strings on purpose: the skeleton attachment's
	secure mode keeps a `data-ui-*` attribute only when its value is empty. -->
<span
	{...rest}
	aria-hidden="true"
	data-ui-skeleton-static=""
	data-ui-skeleton-lines=""
	style:--ui-skeleton-width={typeof width === 'number' ? `${width}px` : width}
>
	{#each indexes as index (index)}
		<Skeleton width={index === count - 1 && count > 1 ? lastLineWidth : '100%'} />
	{/each}
</span>
