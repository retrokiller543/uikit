<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { ProgressBar } from '@tosic/uikit-svelte/progress-bar';

	const { Story } = defineMeta({
		title: 'Components/ProgressBar',
		component: ProgressBar,
		tags: ['autodocs']
	});
</script>

<Story name="Determinate" asChild>
	<ProgressBar aria-label="Uploading statements" value={6} max={10} />
</Story>

<Story name="Indeterminate" asChild>
	<ProgressBar aria-label="Syncing accounts" />
</Story>
