<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Spinner } from '@tosic/uikit-svelte/spinner';

	const { Story } = defineMeta({
		title: 'Components/Spinner',
		component: Spinner,
		tags: ['autodocs'],
		argTypes: { label: { control: 'text' } }
	});
</script>

<Story name="Labelled" args={{ label: 'Saving transaction' }} />

<Story name="Decorative" asChild>
	<p class="row">Importing <Spinner /> <span>The words already say what is happening.</span></p>
</Story>

<style>
	.row {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		margin: 0;
	}
</style>
