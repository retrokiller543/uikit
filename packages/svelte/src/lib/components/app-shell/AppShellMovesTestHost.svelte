<script lang="ts">
	import { Moves, movesLayouts, type MovesLayouts } from '../../test/app-shell-shell.js';
	import AppShellMovesControllerTestHost from './AppShellMovesControllerTestHost.svelte';
	import type { AppShellController, AppShellOpenChange, AppShellTransition } from './types.js';

	type Props = {
		layouts?: MovesLayouts;
		transition?: AppShellTransition;
		/** Receives the shell's controller. */
		oncontroller: (controller: AppShellController<typeof Moves.definition>) => void;
		/** Told the bound layouts whenever they change. */
		onlayouts?: (layouts: MovesLayouts) => void;
		/** Root's `onopenchange`. */
		onopenchange?: (change: AppShellOpenChange<typeof Moves.definition>) => void;
	};

	let {
		layouts = movesLayouts,
		transition,
		oncontroller,
		onlayouts,
		onopenchange
	}: Props = $props();

	const given = $derived(layouts);
	let current = $derived(given);

	$effect(() => onlayouts?.($state.snapshot(current)));
</script>

<div style:width="400px" style:height="300px">
	<Moves.Root bind:layouts={current} {transition} {onopenchange} style="block-size: 100%">
		<Moves.Region id="content" as="main" scroll>
			<div style:block-size="1000px">
				<p>Content</p>
				<input size="1" aria-label="Content field" />
			</div>
			<AppShellMovesControllerTestHost {oncontroller} />
		</Moves.Region>
		<Moves.Region id="header" as="header">
			{#snippet top()}<p>Header</p>{/snippet}
		</Moves.Region>
		<Moves.Region id="tools" as="aside" scroll>
			{#snippet start({ edge })}
				<div data-testid="rail" style:block-size="1000px">
					<p>Rail on {edge}</p>
					<input size="1" aria-label="Rail field" />
				</div>
			{/snippet}
			{#snippet top({ edge })}
				<p data-testid="bar">Bar on {edge}</p>
				<input size="1" aria-label="Bar field" />
			{/snippet}
		</Moves.Region>
		<Moves.Region id="panel" label="Panel">
			{#snippet children({ presentation })}
				<p data-testid="panel-content">Panel as {presentation}</p>
				<input size="1" aria-label="Panel field" />
			{/snippet}
		</Moves.Region>
	</Moves.Root>
</div>
