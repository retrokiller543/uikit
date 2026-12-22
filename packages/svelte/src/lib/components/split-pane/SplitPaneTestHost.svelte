<script lang="ts">
	import SplitPane from './SplitPane.svelte';
	import type { SplitPanePane, SplitPaneProps, SplitPaneSizes, SplitPaneState } from './types.js';

	/** A pane with a member of its own, and the panes of a SplitPane nested in it. */
	type HostPane = SplitPanePane & {
		note?: string;
		nested?: readonly SplitPanePane[];
		frame?: boolean;
	};

	type Props = Omit<SplitPaneProps<HostPane>, 'pane' | 'sizes' | 'collapsed'> & {
		/** Starting value of the bound `sizes`. */
		sizes?: SplitPaneSizes;
		/** Starting value of the bound `collapsed`. */
		collapsed?: readonly string[];
		/** Leaves each pane to its own `content`, which is the host's `own` snippet. */
		ownContent?: boolean;
		/** CSS width and height of the element around the SplitPane. */
		width?: string;
		height?: string;
		dir?: 'ltr' | 'rtl';
		/** Told the bound sizes whenever they change. */
		onsizes?: (sizes: SplitPaneSizes | undefined) => void;
		/** Told the bound sizes as they are when `onresize` is called. */
		onbound?: (sizes: SplitPaneSizes | undefined) => void;
	};

	let {
		panes,
		sizes,
		collapsed,
		ownContent = false,
		width = '408px',
		height = '200px',
		dir = 'ltr',
		onsizes,
		onbound,
		onresize,
		...props
	}: Props = $props();

	const given = $derived(sizes);
	let current = $derived(given);
	const givenCollapsed = $derived(collapsed);
	let currentCollapsed = $derived(givenCollapsed);
	const tell = $derived(onsizes);

	$effect(() => tell?.(current));
</script>

{#snippet all(pane: HostPane, state: SplitPaneState)}
	<p>
		{pane.label}
		{pane.note}
		{state.index}/{state.count}
		{state.orientation}
		<output>{state.size.toFixed(1)}{state.collapsed ? ' collapsed' : ''}</output>
	</p>
	<input aria-label="Field {pane.id}" />
	{#if pane.frame}<iframe title="Frame" srcdoc="<p>Framed</p>"></iframe>{/if}
	{#if pane.nested}<SplitPane
			panes={pane.nested}
			orientation="vertical"
			data-testid="nested"
		/>{/if}
{/snippet}
{#snippet own(pane: HostPane, state: SplitPaneState)}
	<b>Own {pane.id} {pane.note ?? 'plain'} {state.index}</b>
{/snippet}

<div {dir} style:width style:height>
	<SplitPane
		{...props}
		panes={ownContent ? panes.map((pane) => ({ ...pane, content: own })) : panes}
		pane={ownContent ? undefined : all}
		bind:sizes={current}
		bind:collapsed={currentCollapsed}
		onresize={(event) => {
			onbound?.(current);
			onresize?.(event);
		}}
		style="height: 100%"
		data-testid="split"
	/>
</div>
