<script lang="ts">
	import { Drawers } from '../../test/app-shell-shell.js';
	import AppShellDrawerControllerTestHost from './AppShellDrawerControllerTestHost.svelte';
	import type { AppShellDock, AppShellOpenChange } from './types.js';

	type Props = {
		/** The navigation's dock. */
		dock?: Partial<AppShellDock<'nav'>>;
		/** The navigation's `label`; `null` leaves it out. */
		label?: string | null;
		/** The navigation's `closeOnNavigate`. */
		closeOnNavigate?: boolean;
		/** The navigation's `visible`. */
		visible?: boolean;
		onopenchange?: (change: AppShellOpenChange<typeof Drawers.definition>) => void;
	};

	let { dock = {}, label = 'Navigation', closeOnNavigate, visible, onopenchange }: Props = $props();
</script>

<div style:width="400px" style:height="300px">
	<Drawers.Root
		layouts={{ default: [{ region: 'nav', edge: 'start', presentation: 'drawer', ...dock }] }}
		{onopenchange}
		style="block-size: 100%"
	>
		<Drawers.Region id="content">
			<p>Content</p>
			<AppShellDrawerControllerTestHost />
		</Drawers.Region>
		<Drawers.Region id="nav" as="nav" label={label ?? undefined} {closeOnNavigate} {visible}>
			{#snippet children({ presentation })}
				<p>Navigation as {presentation}</p>
				<a href="#plain">Plain</a>
				<a href="#blank" target="_blank">New tab</a>
				<a href="#file" download>Download</a>
				<a href="#prevented" onclick={(event) => event.preventDefault()}>Prevented</a>
			{/snippet}
		</Drawers.Region>
		<Drawers.Trigger for="nav">
			{#snippet children({ attachment })}
				<button {@attach attachment} data-testid="trigger">Menu</button>
			{/snippet}
		</Drawers.Trigger>
	</Drawers.Root>
</div>
