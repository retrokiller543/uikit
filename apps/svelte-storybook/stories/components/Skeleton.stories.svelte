<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Skeleton, SkeletonLines } from '@tosic/uikit-svelte/skeleton';

	const { Story } = defineMeta({
		title: 'Components/Skeleton',
		component: Skeleton,
		tags: ['autodocs']
	});
</script>

<script lang="ts">
	import { skeleton } from '@tosic/uikit-svelte/attachments';

	let loading = $state(true);
</script>

<Story name="Shapes" asChild>
	<div class="row">
		<Skeleton width={48} height={48} shape="circle" />
		<Skeleton width={96} height={48} shape="rounded" />
		<Skeleton width={96} height={48} shape="rectangle" />
	</div>
</Story>

<Story name="Text" asChild>
	<div class="column">
		<SkeletonLines width="40%" />
		<SkeletonLines lines={3} lastLineWidth="52%" />
	</div>
</Story>

<Story name="Generated placeholders" asChild>
	<div class="column">
		<button type="button" onclick={() => (loading = !loading)}>
			{loading ? 'Finish loading' : 'Load again'}
		</button>
		<div
			class="column"
			{@attach loading && skeleton({ expectedCount: 3, placeholderHeight: '4rem', secure: true })}
		>
			<template data-ui-skeleton-template>
				<article class="item">
					<Skeleton width={40} height={40} shape="circle" />
					<SkeletonLines lines={2} width="70%" />
				</article>
			</template>
			{#if !loading}
				{#each ['Coffee House', 'Salary', 'Electric utility'] as merchant (merchant)}
					<article class="item"><strong>{merchant}</strong></article>
				{/each}
			{/if}
		</div>
	</div>
</Story>

<style>
	.row {
		display: flex;
		align-items: center;
		gap: var(--space-3);
	}

	.column {
		display: grid;
		gap: var(--space-3);
		width: min(26rem, calc(100vw - 3rem));
		justify-items: start;
	}

	.item {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		width: 100%;
	}
</style>
