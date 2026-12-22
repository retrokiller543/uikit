<!--
	The "Move to …" commands of the AppShell story "Moving regions". `use()` reads its shell from the
	context of a component below Root, so the story cannot call it in its own markup.
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import type { AppShellEdge, AppShellPresentation } from '@tosic/uikit-svelte/app-shell';

	type Controller = {
		move(region: 'tools', edge: AppShellEdge): void;
		setPresentation(region: 'tools', presentation: AppShellPresentation): void;
	};

	let { use }: { use: () => Controller } = $props();

	const shell = untrack(() => use());
	const edges: AppShellEdge[] = ['top', 'start', 'end', 'bottom'];
</script>

<div role="group" aria-label="Move the tools">
	{#each edges as edge (edge)}
		<button type="button" onclick={() => shell.move('tools', edge)}>Move to {edge}</button>
	{/each}
	<button type="button" onclick={() => shell.setPresentation('tools', 'stack')}>
		Lay over the content
	</button>
	<button type="button" onclick={() => shell.setPresentation('tools', 'inline')}>
		Beside the content
	</button>
</div>
