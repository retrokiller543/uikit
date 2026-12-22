<script lang="ts">
	import { Shell, type HostLayouts } from '../../test/app-shell-shell.js';
	import AppShellControllerTestHost from './AppShellControllerTestHost.svelte';
	import type {
		AppShellAreaPresentation,
		AppShellOpenChange,
		AppShellRegionState
	} from './types.js';

	type Props = {
		layouts: HostLayouts;
		mode?: 'wide' | 'narrow';
		/** Leaves the aside out of the markup. */
		withoutAside?: boolean;
		/** The sidebar's `visible`. */
		sidebarVisible?: boolean;
		/** The sidebar's `customLayout`. */
		sidebarLayout?: 'inline' | 'overlay';
		/** The Trigger's `modes`. */
		triggerModes?: readonly ('wide' | 'narrow')[];
		/** Gives the aside a `children` snippet in place of its edge snippets. */
		asideChildren?: boolean;
		/** The `presentation` of the aside's `notes` area. */
		notes?:
			| AppShellAreaPresentation
			| { wide?: AppShellAreaPresentation; narrow?: AppShellAreaPresentation };
		onopenchange?: (change: AppShellOpenChange<typeof Shell.definition>) => void;
		/** Told the bound layouts whenever they change. */
		onlayouts?: (layouts: HostLayouts) => void;
	};

	let {
		layouts,
		mode,
		withoutAside = false,
		sidebarVisible = true,
		sidebarLayout,
		triggerModes,
		asideChildren = false,
		notes = 'inline',
		onopenchange,
		onlayouts
	}: Props = $props();

	const given = $derived(layouts);
	let current = $derived(given);

	$effect(() => onlayouts?.(current));
</script>

{#snippet asideAll(state: AppShellRegionState)}
	<p>Aside children {state.edge} {state.orientation} {state.presentation} {state.mode}</p>
{/snippet}

<div style:width="400px" style:height="300px">
	<Shell.Root
		bind:layouts={current}
		{mode}
		{onopenchange}
		style="block-size: 100%"
		data-testid="shell"
	>
		<Shell.Region id="content" as="main" scroll class="mine">
			{#snippet children({ mode })}
				<p>Content in {mode}</p>
				<AppShellControllerTestHost />
			{/snippet}
		</Shell.Region>
		<Shell.Region id="header" as="header">
			{#snippet top({ edge, orientation, presentation })}
				<p>Header on {edge}, {orientation}, {presentation}</p>
			{/snippet}
		</Shell.Region>
		<Shell.Region id="sidebar" as="nav" visible={sidebarVisible} customLayout={sidebarLayout}>
			{#snippet start({ edge, open })}
				<p>Sidebar rail on {edge}{open ? ', open' : ''}</p>
				<input aria-label="Sidebar field" />
			{/snippet}
			{#snippet top({ edge })}
				<p>Sidebar bar on {edge}</p>
			{/snippet}
			{#snippet custom({ content, layout, open, toggle })}
				<button onclick={toggle}>Custom {layout}{open ? ', open' : ''}</button>
				{@render content()}
			{/snippet}
		</Shell.Region>
		{#if !withoutAside}
			<Shell.Region id="aside" as="aside" children={asideChildren ? asideAll : undefined}>
				{#snippet end({ edge })}
					<p>Aside on {edge}</p>
					<Shell.Area region="aside" id="tools" as="section" scroll>Tools</Shell.Area>
					<Shell.Area region="aside" id="notes" presentation={notes}>
						Notes
						{#snippet custom({ content, area, mode })}
							<div data-testid="custom-area">Custom {area} in {mode} {@render content()}</div>
						{/snippet}
					</Shell.Area>
				{/snippet}
			</Shell.Region>
		{/if}
		<Shell.Region id="footer" as="footer">
			{#snippet bottom()}<p>Footer</p>{/snippet}
		</Shell.Region>
		<Shell.Trigger for="sidebar" modes={triggerModes}>
			{#snippet children({ attachment, open })}
				<button {@attach attachment} data-testid="trigger">Menu {open ? 'open' : 'closed'}</button>
			{/snippet}
		</Shell.Trigger>
	</Shell.Root>
</div>
