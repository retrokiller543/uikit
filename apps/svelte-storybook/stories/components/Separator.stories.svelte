<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Separator } from '@tosic/uikit-svelte/separator';

	const { Story } = defineMeta({
		title: 'Components/Separator',
		component: Separator,
		tags: ['autodocs'],
		argTypes: {
			orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] }
		}
	});
</script>

<Story name="Horizontal" asChild>
	<section class="stack">
		<p>The statement period closes on the 28th.</p>
		<Separator />
		<p>Payments made after that appear on the next statement.</p>
	</section>
</Story>

<Story name="Vertical" asChild>
	<div class="row">
		<span>Updated 2 minutes ago</span>
		<Separator orientation="vertical" />
		<span>3 accounts</span>
		<Separator orientation="vertical" />
		<span>USD</span>
	</div>
</Story>

<style>
	.stack {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		width: 24rem;
	}

	.stack p {
		margin: 0;
	}

	.row {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		margin: 0;
	}
</style>
