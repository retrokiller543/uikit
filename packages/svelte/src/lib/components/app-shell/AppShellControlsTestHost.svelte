<script lang="ts">
	import { Controls } from '../../test/app-shell-shell.js';
	import type { AppShellOpenChange, AppShellPresentation } from './types.js';

	type Props = {
		/** How the panel is docked. */
		presentation?: AppShellPresentation;
		/** Whether the Trigger's button is rendered. */
		button?: boolean;
		onopenchange?: (change: AppShellOpenChange<typeof Controls.definition>) => void;
	};

	let { presentation = 'inline', button = true, onopenchange }: Props = $props();

	let headerCalls = $state(0);
</script>

<Controls.Root
	layouts={{
		default: [
			{ region: 'header', edge: 'top', presentation: 'custom' },
			{ region: 'panel', edge: 'start', presentation }
		]
	}}
	{onopenchange}
>
	<Controls.Region id="content">Content</Controls.Region>
	<Controls.Region id="header">
		{#snippet top()}Header{/snippet}
		{#snippet custom({ openRegion, closeRegion, open })}
			<button
				onclick={() => {
					openRegion();
					closeRegion();
					headerCalls++;
				}}
			>
				Header controls
			</button>
			<p data-testid="header-state">{open ? 'open' : 'closed'} after {headerCalls}</p>
		{/snippet}
	</Controls.Region>
	<Controls.Region id="panel">
		{#snippet start()}
			<Controls.Area region="panel" id="tools" presentation="custom">
				Tools
				{#snippet custom({ content, open, openRegion, closeRegion, toggle })}
					<p data-testid="panel-state">{open ? 'open' : 'closed'}</p>
					<button onclick={openRegion}>Open panel</button>
					<button onclick={closeRegion}>Close panel</button>
					<button onclick={toggle}>Toggle panel</button>
					{@render content()}
				{/snippet}
			</Controls.Area>
		{/snippet}
	</Controls.Region>
	<Controls.Trigger for="panel">
		{#snippet children({ attachment })}
			{#if button}
				<button {@attach attachment} data-testid="trigger">Panel</button>
			{/if}
		{/snippet}
	</Controls.Trigger>
</Controls.Root>
