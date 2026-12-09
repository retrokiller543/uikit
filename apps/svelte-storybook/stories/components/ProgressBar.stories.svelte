<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { ProgressBar } from '@tosic/uikit-svelte/progress-bar';

	const { Story } = defineMeta({
		title: 'Components/ProgressBar',
		component: ProgressBar,
		tags: ['autodocs'],
		argTypes: { value: { control: { type: 'range', min: 0, max: 10 } } }
	});
</script>

<Story name="Determinate" args={{ 'aria-label': 'Uploading statements', value: 6, max: 10 }} />

<Story name="Indeterminate" args={{ 'aria-label': 'Syncing accounts' }} />
