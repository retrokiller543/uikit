<!--
	@component
	One decorative loading block with explicit geometry. Use it inside a region carrying the
	`skeleton` attachment when the loading layout needs a non-text shape such as an avatar,
	thumbnail, control or chart; `SkeletonLines` covers text. Numbers are pixel lengths; strings may
	be any CSS length. Match `width`, `height` and `minWidth` to the loaded element to prevent
	layout shift.

	For generated collection placeholders, put blocks inside the single top-level element of a
	direct `<template data-ui-skeleton-template>` and set `placeholderHeight` to the loaded row
	height. The attachment keeps this static geometry when it sanitizes generated templates with
	`secure: true`.

	The block takes no children and no label: it is always `aria-hidden`, and the attached
	container carries the loading semantics (`aria-busy` and `inert` by default). `shape` is
	exposed as `data-shape`; the theme draws the fill and the radius. `class` and other attributes
	go to the root `<span>`.

	@example
	```svelte
	<div {@attach loading && skeleton({ expectedCount: 3, placeholderHeight: '4rem', secure: true })}>
		<template data-ui-skeleton-template>
			<article><Skeleton width="2.5rem" height="2.5rem" shape="circle" /></article>
		</template>
	</div>
	```
-->
<script lang="ts">
	import './skeleton.css';
	import type { SkeletonProps } from './types.js';

	let { width, height, minWidth, shape = 'rounded', ...rest }: SkeletonProps = $props();

	// The attributes below are written as empty strings on purpose: the skeleton attachment's
	// secure mode keeps a `data-ui-*` attribute only when its value is empty.

	function length(value: number | string | undefined): string | undefined {
		return typeof value === 'number' ? `${value}px` : value;
	}
</script>

<span
	{...rest}
	aria-hidden="true"
	data-ui-skeleton=""
	data-ui-skeleton-block=""
	data-ui-skeleton-static=""
	data-shape={shape}
	style:--ui-skeleton-width={length(width)}
	style:--ui-skeleton-height={length(height)}
	style:--ui-skeleton-min-width={length(minWidth)}
></span>
