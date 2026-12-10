<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Tag } from '@tosic/uikit-svelte/tag';

	const { Story } = defineMeta({
		title: 'Components/Tag',
		component: Tag,
		tags: ['autodocs'],
		argTypes: {
			variant: {
				control: 'select',
				options: ['neutral', 'accent', 'info', 'success', 'warning', 'danger']
			}
		}
	});
</script>

<script lang="ts">
	let categories = $state(['Groceries', 'Rent', 'Travel']);
</script>

<Story name="Neutral" asChild>
	<Tag>Groceries</Tag>
</Story>

<Story name="Variants" asChild>
	<div class="row">
		<Tag>SEK</Tag>
		<Tag variant="accent">Checking</Tag>
		<Tag variant="info">Scheduled</Tag>
		<Tag variant="success">Reconciled</Tag>
		<Tag variant="warning">Needs review</Tag>
		<Tag variant="danger">Overdue</Tag>
	</div>
</Story>

<Story name="Removable" asChild>
	<div class="row">
		{#each categories as category (category)}
			<Tag
				onremove={() => (categories = categories.filter((each) => each !== category))}
				removeLabel={`Remove ${category}`}
			>
				{category}
			</Tag>
		{:else}
			<p>All tags removed.</p>
		{/each}
	</div>
</Story>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}
</style>
