<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Textarea } from '@tosic/uikit-svelte/textarea';

	const { Story } = defineMeta({
		title: 'Components/Textarea',
		component: Textarea,
		tags: ['autodocs']
	});
</script>

<Story name="Default" asChild>
	<div class="width">
		<Textarea name="notes" rows={4} placeholder="Add reconciliation notes" aria-label="Notes" />
	</div>
</Story>

<style>
	.width {
		width: 24rem;
	}
</style>
