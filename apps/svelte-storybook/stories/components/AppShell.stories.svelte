<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { defineAppShell, type AppShellLayouts } from '@tosic/uikit-svelte/app-shell';
	import AppShellMoveCommands from './AppShellMoveCommands.svelte';
	import {
		playAreas,
		playCollapsible,
		playDrawer,
		playMoves,
		playResponsive,
		playSideRail,
		playStacked,
		playStatic
	} from './AppShell.play.js';

	const Shell = defineAppShell({
		main: 'content',
		regions: {
			content: {},
			header: { edges: ['top'] },
			sidebar: { edges: ['start'] }
		}
	});

	const Responsive = defineAppShell({
		main: 'content',
		regions: { content: {}, menu: { edges: ['top', 'start'] } },
		modes: ['narrow', 'wide'],
		responsive: { initial: 'wide', queries: { narrow: '(max-width: 40rem)' } }
	});

	const Collapsible = defineAppShell({
		main: 'content',
		regions: {
			content: {},
			header: { edges: ['top'] },
			sidebar: { edges: ['start'], openable: true, defaultOpen: true }
		}
	});

	const Stacked = defineAppShell({
		main: 'content',
		regions: { content: {}, details: { edges: ['end'] } }
	});

	const Areas = defineAppShell({
		main: 'content',
		regions: {
			content: {},
			sidebar: { edges: ['start'], areas: ['brand', 'links', 'account'] }
		},
		modes: ['full', 'compact']
	});

	const Movable = defineAppShell({
		main: 'content',
		regions: { content: {}, bar: { edges: ['top', 'start'] } },
		modes: ['narrow', 'wide']
	});

	const Drawer = defineAppShell({
		main: 'content',
		regions: { content: {}, nav: { edges: ['start'], openable: true } },
		modes: ['narrow', 'wide']
	});

	const Dockable = defineAppShell({
		main: 'content',
		regions: {
			content: {},
			header: { edges: ['top'] },
			tools: { edges: ['top', 'bottom', 'start', 'end'] }
		}
	});

	const sections = ['Overview', 'Accounts', 'Reports'];
	const tools = ['Select', 'Draw', 'Measure'];

	const { Story } = defineMeta({
		title: 'Components/AppShell',
		tags: ['autodocs'],
		parameters: { layout: 'padded' }
	});
</script>

<script lang="ts">
	let layouts = $state<AppShellLayouts<typeof Shell.definition>>({
		default: [
			{ region: 'header', edge: 'top' },
			{ region: 'sidebar', edge: 'start', size: '12rem' }
		]
	});
	let detailsShown = $state(true);
	let areaMode = $state<'full' | 'compact'>('full');
	let barMode = $state<'narrow' | 'wide'>('narrow');
	let drawerMode = $state<'narrow' | 'wide'>('narrow');
	let dockLayouts = $state<AppShellLayouts<typeof Dockable.definition>>({
		default: [
			{ region: 'header', edge: 'top' },
			{ region: 'tools', edge: 'start', size: '10rem' }
		]
	});
	let barLayouts = $state<AppShellLayouts<typeof Movable.definition>>({
		narrow: [{ region: 'bar', edge: 'top' }],
		wide: [{ region: 'bar', edge: 'start', size: '12rem' }]
	});
</script>

<Story name="Static app" asChild play={playStatic}>
	<Shell.Root bind:layouts style="block-size: 20rem">
		<Shell.Region id="header" as="header">
			{#snippet top()}<strong>Ledger</strong>{/snippet}
		</Shell.Region>
		<Shell.Region id="sidebar" as="nav" aria-label="Sections">
			{#snippet start()}<a href="#overview">Overview</a><a href="#accounts">Accounts</a>{/snippet}
		</Shell.Region>
		<Shell.Region id="content" as="main" scroll>
			<p>Main content fills what the header and the sidebar leave.</p>
		</Shell.Region>
	</Shell.Root>
</Story>

<!--
`responsive` picks the mode by media queries after mount; the server renders `initial`. Narrow the
window below 40rem to move the menu from the side to the top.
-->
<Story name="Responsive modes" asChild play={playResponsive}>
	<Responsive.Root
		style="block-size: 20rem"
		layouts={{
			narrow: [{ region: 'menu', edge: 'top' }],
			wide: [{ region: 'menu', edge: 'start', size: '12rem' }]
		}}
	>
		<Responsive.Region id="menu" as="nav" aria-label="Menu">
			{#snippet children({ mode })}<strong>Menu</strong><span>{mode} mode</span>{/snippet}
		</Responsive.Region>
		<Responsive.Region id="content" as="main">
			{#snippet children({ mode })}<p>The shell is in {mode} mode.</p>{/snippet}
		</Responsive.Region>
	</Responsive.Root>
</Story>

<Story name="Collapsible sidebar" asChild play={playCollapsible}>
	<Collapsible.Root
		style="block-size: 20rem"
		layouts={{
			default: [
				{ region: 'header', edge: 'top' },
				{ region: 'sidebar', edge: 'start', size: '12rem', presentation: 'collapsible' }
			]
		}}
	>
		<Collapsible.Region id="header" as="header">
			{#snippet top()}
				<Collapsible.Trigger for="sidebar">
					{#snippet children({ attachment })}
						<button type="button" {@attach attachment}>Sidebar</button>
					{/snippet}
				</Collapsible.Trigger>
				<strong>Ledger</strong>
			{/snippet}
		</Collapsible.Region>
		<Collapsible.Region id="sidebar" as="aside" aria-label="Sidebar">
			{#snippet start()}<p>Filters</p>{/snippet}
		</Collapsible.Region>
		<Collapsible.Region id="content" as="main">
			<p>The main region takes the room the closed sidebar leaves.</p>
		</Collapsible.Region>
	</Collapsible.Root>
</Story>

<!-- A `stack` dock lies over the main region on its edge instead of taking room beside it. -->
<Story name="Stacked region" asChild play={playStacked}>
	<Stacked.Root
		style="block-size: 20rem"
		layouts={{
			default: [{ region: 'details', edge: 'end', size: '14rem', presentation: 'stack' }]
		}}
	>
		<Stacked.Region id="details" as="aside" aria-label="Details" visible={detailsShown}>
			{#snippet end()}<strong>Details</strong>
				<p>Laid over the main region.</p>{/snippet}
		</Stacked.Region>
		<Stacked.Region id="content" as="main">
			<button type="button" onclick={() => (detailsShown = !detailsShown)}>
				{detailsShown ? 'Hide' : 'Show'} details
			</button>
			<p>Main content keeps its full width.</p>
		</Stacked.Region>
	</Stacked.Root>
</Story>

<!--
Areas split a region's content, and each takes `inline`, `hidden` or `custom` per mode. In the
compact mode the links fold into a disclosure and the account is hidden.
-->
<Story name="Areas" asChild play={playAreas}>
	<button type="button" onclick={() => (areaMode = areaMode === 'full' ? 'compact' : 'full')}>
		Switch to {areaMode === 'full' ? 'compact' : 'full'}
	</button>
	<Areas.Root
		style="block-size: 20rem"
		mode={areaMode}
		layouts={{
			full: [{ region: 'sidebar', edge: 'start', size: '14rem' }],
			compact: [{ region: 'sidebar', edge: 'start', size: '10rem' }]
		}}
	>
		<Areas.Region id="sidebar" as="aside" aria-label="Sidebar">
			{#snippet start()}
				<Areas.Area region="sidebar" id="brand"><strong>Ledger</strong></Areas.Area>
				<Areas.Area region="sidebar" id="links" presentation={{ compact: 'custom' }}>
					{#each sections as section (section)}
						<div><a href="#{section.toLowerCase()}">{section}</a></div>
					{/each}
					{#snippet custom({ content })}
						<details>
							<summary>Links</summary>
							{@render content()}
						</details>
					{/snippet}
				</Areas.Area>
				<Areas.Area region="sidebar" id="account" presentation={{ compact: 'hidden' }}>
					Signed in as Ada
				</Areas.Area>
			{/snippet}
		</Areas.Region>
		<Areas.Region id="content" as="main">
			<p>The shell is in {areaMode} mode.</p>
		</Areas.Region>
	</Areas.Root>
</Story>

<!--
Where a region sits is layout state, one layout per mode: the same region is a top bar in one and a
side rail in the other, rendering the snippet of the edge it is on.
`defineAppShell` shows how to keep the person's layout in a cookie.
-->
<Story name="Top bar to side rail" asChild play={playSideRail}>
	<button type="button" onclick={() => (barMode = barMode === 'narrow' ? 'wide' : 'narrow')}>
		Switch to {barMode === 'narrow' ? 'wide' : 'narrow'}
	</button>
	<Movable.Root bind:layouts={barLayouts} mode={barMode} style="block-size: 20rem">
		<Movable.Region id="bar" as="nav" aria-label="Sections">
			{#snippet top()}
				<strong>Ledger</strong>
				{#each sections as section (section)}
					<a href="#{section.toLowerCase()}">{section}</a>
				{/each}
			{/snippet}
			{#snippet start()}
				<strong>Ledger</strong>
				<small>Sections</small>
				{#each sections as section (section)}
					<a href="#{section.toLowerCase()}">{section}</a>
				{/each}
			{/snippet}
		</Movable.Region>
		<Movable.Region id="content" as="main">
			<p>The shell is in {barMode} mode.</p>
		</Movable.Region>
	</Movable.Root>
</Story>

<!--
In the narrow mode the navigation is a drawer: a modal dialog on its edge that the Trigger opens. It
closes on Escape, on a click outside it and when one of its links is followed. In the wide mode the
same region is an inline sidebar and the Trigger is not rendered.
-->
<Story name="Navigation drawer" asChild play={playDrawer}>
	<button type="button" onclick={() => (drawerMode = drawerMode === 'narrow' ? 'wide' : 'narrow')}>
		Switch to {drawerMode === 'narrow' ? 'wide' : 'narrow'}
	</button>
	<Drawer.Root
		mode={drawerMode}
		style="block-size: 20rem"
		layouts={{
			narrow: [{ region: 'nav', edge: 'start', size: '16rem', presentation: 'drawer' }],
			wide: [{ region: 'nav', edge: 'start', size: '12rem' }]
		}}
	>
		<Drawer.Region id="nav" as="nav" label="Navigation">
			{#snippet start()}
				<strong>Ledger</strong>
				{#each sections as section (section)}
					<a href="#{section.toLowerCase()}">{section}</a>
				{/each}
			{/snippet}
		</Drawer.Region>
		<Drawer.Region id="content" as="main">
			<Drawer.Trigger for="nav" modes={['narrow']}>
				{#snippet children({ attachment })}
					<button type="button" {@attach attachment}>Menu</button>
				{/snippet}
			</Drawer.Trigger>
			<p>The shell is in {drawerMode} mode.</p>
		</Drawer.Region>
	</Drawer.Root>
</Story>

<!--
The controller from `use()` moves regions: `move` docks one on another edge and `setPresentation`
changes how it is shown, and both write the layout to `bind:layouts`. The tools render one snippet on
`start` and `end`, so that move only re-places them. On `top` and `bottom` they render their bar
instead, and that change runs in a view transition, which the themes animate by naming each region.
The buttons are a small component inside Root, since `use()` reads the shell from the context of a
component below Root: `AppShellMoveCommands.svelte`, whose source follows the example, gets
`Dockable.use`, calls it and then `move('tools', edge)` or `setPresentation('tools', 'stack')`.
-->
<Story name="Moving regions" asChild play={playMoves}>
	<Dockable.Root bind:layouts={dockLayouts} style="block-size: 20rem">
		<Dockable.Region id="header" as="header">
			{#snippet top()}<strong>Ledger</strong>{/snippet}
		</Dockable.Region>
		<Dockable.Region id="tools" as="aside" aria-label="Tools">
			{#snippet start({ edge })}
				<strong>Tools</strong>
				<small>Docked on {edge}</small>
				{#each tools as tool (tool)}
					<button type="button">{tool}</button>
				{/each}
			{/snippet}
			{#snippet top({ edge })}
				<strong>Tools</strong>
				{#each tools as tool (tool)}
					<button type="button">{tool}</button>
				{/each}
				<small>Docked on {edge}</small>
			{/snippet}
		</Dockable.Region>
		<Dockable.Region id="content" as="main">
			<AppShellMoveCommands use={Dockable.use} />
			<p>
				The tools are docked on {dockLayouts.default.find(({ region }) => region === 'tools')
					?.edge}.
			</p>
		</Dockable.Region>
	</Dockable.Root>
</Story>
