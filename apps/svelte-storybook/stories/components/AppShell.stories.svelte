<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { defineAppShell, type AppShellLayouts } from '@tosic/uikit-svelte/app-shell';

	const Shell = defineAppShell({
		main: 'content',
		regions: {
			content: {},
			header: { edges: ['top'] },
			sidebar: { edges: ['start'] }
		}
	});

	const { Story } = defineMeta({
		title: 'Components/AppShell',
		tags: ['autodocs']
	});
</script>

<script lang="ts">
	let layouts = $state<AppShellLayouts<typeof Shell.definition>>({
		default: [
			{ region: 'header', edge: 'top' },
			{ region: 'sidebar', edge: 'start', size: '12rem' }
		]
	});
</script>

<Story name="Static app" asChild>
	<Shell.Root bind:layouts style="block-size: 20rem">
		<Shell.Region id="header" as="header">
			{#snippet top()}<strong>Header</strong>{/snippet}
		</Shell.Region>
		<Shell.Region id="sidebar" as="nav" aria-label="Sections">
			{#snippet start()}<p>Sidebar</p>{/snippet}
		</Shell.Region>
		<Shell.Region id="content" as="main" scroll>
			<p>Main content fills what the header and the sidebar leave.</p>
		</Shell.Region>
	</Shell.Root>
</Story>
