<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Badge } from '@tosic/uikit-svelte/badge';

	const { Story } = defineMeta({
		title: 'Components/Badge',
		component: Badge,
		tags: ['autodocs'],
		argTypes: {
			variant: {
				control: 'select',
				options: ['neutral', 'accent', 'info', 'success', 'warning', 'danger']
			}
		}
	});
</script>

<Story name="Neutral" asChild>
	<Badge>Draft</Badge>
</Story>

<Story name="Variants" asChild>
	<div class="row">
		<Badge>Draft</Badge>
		<Badge variant="accent">New</Badge>
		<Badge variant="info">Scheduled</Badge>
		<Badge variant="success">Reconciled</Badge>
		<Badge variant="warning">Needs review</Badge>
		<Badge variant="danger">Overdue</Badge>
	</div>
</Story>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}
</style>
