<!--
	The "Move to …" commands of the "Moving regions" example. `use()` reads its shell from the context
	of a component below Root, so the example passes `Dockable.use` in and the commands call it here.
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import type { AppShellController, AppShellEdge } from '@tosic/uikit-svelte/app-shell';

	/** The part of the story's definition the commands rely on: `tools` docks on any edge. */
	type ToolsShell = {
		main: 'content';
		regions: { content: object; tools: { edges: readonly AppShellEdge[] } };
	};

	type Props = {
		use: () => Pick<AppShellController<ToolsShell>, 'move' | 'setPresentation'>;
	};

	let { use }: Props = $props();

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
