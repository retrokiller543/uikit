<!--
	@component
	The element of an app shell from `defineAppShell`: a CSS grid that places the Regions written in
	its `children` where the current mode's layout docks them. See `defineAppShell`.
-->
<script lang="ts">
	import { onMount, setContext, untrack } from 'svelte';
	import AppShellRegionView from './AppShellRegionView.svelte';
	import { AppShellModel, type AppShellBinding } from './app-shell-model.svelte.js';
	import './app-shell.css';
	import type { AppShellDefinition, AppShellLayout, AppShellRootProps } from './types.js';

	type Props = Omit<AppShellRootProps<AppShellDefinition>, 'mode' | 'layouts' | 'onopenchange'> & {
		__shell: AppShellBinding;
		mode?: string;
		layouts: Record<string, AppShellLayout>;
		onopenchange?: (change: {
			region: string;
			open: boolean;
			source: 'trigger' | 'controller';
		}) => void;
	};

	let {
		__shell,
		children,
		layouts = $bindable(),
		mode,
		onopenchange,
		id,
		...rest
	}: Props = $props();

	const uid = $props.id();
	const shell = untrack(() => __shell);
	const model = new AppShellModel(shell, {
		id: () => id ?? `ui-app-shell-${uid}`,
		mode: () => mode,
		layouts: () => layouts,
		onopenchange: (change) => onopenchange?.(change)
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
	id={model.id}
	style:grid-template-columns={model.placed.grid.columns}
	style:grid-template-rows={model.placed.grid.rows}
	data-ui-app-shell
	data-mode={model.mode}
>
	{#each model.placed.regions as placement (placement.region)}
		<AppShellRegionView {model} binding={shell} {placement} />
	{/each}
</div>
