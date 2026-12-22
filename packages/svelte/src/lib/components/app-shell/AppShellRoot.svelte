<!--
	@component
	The element of an app shell from `defineAppShell`: a CSS grid that places the Regions written in
	its `children` where the current mode's layout docks them. See `defineAppShell`.
-->
<script lang="ts">
	import { onMount, setContext, untrack } from 'svelte';
	import AppShellRegionView from './AppShellRegionView.svelte';
	import {
		AppShellModel,
		type AppShellBinding,
		type ModelOptions
	} from './app-shell-model.svelte.js';
	import '../dialog/edge-panel.css';
	import './app-shell.css';
	import { keepThroughMove } from './moves.js';
	import type { AppShellDefinition, AppShellLayout, AppShellRootProps } from './types.js';

	type Props = Omit<AppShellRootProps<AppShellDefinition>, 'mode' | 'layouts' | 'onopenchange'> & {
		__shell: AppShellBinding;
		mode?: string;
		layouts: Record<string, AppShellLayout>;
		onopenchange?: ModelOptions['onopenchange'];
	};

	let {
		__shell,
		children,
		layouts = $bindable(),
		mode,
		onopenchange,
		transition = true,
		id,
		...rest
	}: Props = $props();

	const uid = $props.id();
	const shell = untrack(() => __shell);
	const model = new AppShellModel(shell, {
		id: () => id ?? `ui-app-shell-${uid}`,
		mode: () => mode,
		layouts: () => layouts,
		setLayout: (mode, layout) => (layouts = { ...layouts, [mode]: layout }),
		transition: () => transition,
		onopenchange: (change) => onopenchange?.(change)
	});
	let element = $state<HTMLElement>();
	let rendered = '';
	let restore: (() => void) | undefined;

	const regionIds = Object.keys(model.definition.regions);
	const drawers = $derived(
		model.placed.regions
			.filter(({ presentation }) => presentation === 'drawer')
			.sort((a, b) => regionIds.indexOf(a.region) - regionIds.indexOf(b.region))
	);

	/**
	 * The placed regions other than drawers, for the keyed `{#each}`. Svelte reads them right before
	 * it reorders the regions' elements, which drops their focus and scrolling, so a new order notes
	 * both first; the effect below gives them back once the regions are in their new order.
	 */
	function inOrder() {
		const regions = model.placed.regions.filter(({ presentation }) => presentation !== 'drawer');
		const order = regions.map(({ region }) => region).join('\n');
		const shellElement = untrack(() => element);

		if (shellElement && order !== rendered) restore = keepThroughMove(shellElement);

		rendered = order;

		return regions;
	}

	$effect(() => {
		void model.placed.regions;
		restore?.();
		restore = undefined;
	});

	setContext(shell.root, model);

	onMount(() => {
		model.validate();

		return model.followQueries();
	});
</script>

{@render children()}
<div
	{...rest}
	bind:this={element}
	id={model.id}
	style:grid-template-columns={model.placed.grid.columns}
	style:grid-template-rows={model.placed.grid.rows}
	data-ui-app-shell
	data-mode={model.mode}
>
	{#each inOrder() as placement (placement.region)}
		<AppShellRegionView {model} binding={shell} {placement} />
	{/each}
	<!--
		Drawers come last, in the definition's order, so a move never reorders their elements: a modal
		dialog taken out of the document leaves the top layer and stays open without being modal.
	-->
	{#each drawers as placement (placement.region)}
		<AppShellRegionView {model} binding={shell} {placement} />
	{/each}
</div>
