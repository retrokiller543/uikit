<script lang="ts">
	import { skeleton } from '../../attachments/index.js';
	import Skeleton from './Skeleton.svelte';
	import SkeletonText from './SkeletonText.svelte';

	let loading = $state(true);
</script>

<button type="button" onclick={() => (loading = false)}>Finish loading</button>

<div {@attach loading && skeleton({ expectedCount: 2, placeholderHeight: '5rem', secure: true })}>
	<template data-ui-skeleton-template>
		<article class="card">
			<SkeletonText width="64%" />
			<SkeletonText lines={2} lastLineWidth="76%" />
			<Skeleton width={32} height="2rem" shape="circle" />
		</article>
	</template>
</div>
