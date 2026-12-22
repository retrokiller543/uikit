<!--
	@component
	The element of an app shell from `defineAppShell`: a CSS grid that places the regions where the
	current mode's layout docks them, with the main region in what is left. Write the shell's Regions
	in its `children`; each renders nothing where it is written, and Root renders the regions inside its
	element in reading order: the top docks, the start docks, the main region, the end docks and the
	bottom docks. The server's markup is already placed.

	**Keeping the person's layout.** Persistence is the app's. With SvelteKit, write `layouts` to a
	cookie when it changes and read it in `+layout.server.ts`, so the server renders the stored layout.
	In `+layout.svelte`, start from the loaded layouts and pass them to Root with `bind:layouts`:

	```ts
	import { untrack } from 'svelte';

	let { data, children } = $props();
	let layouts = $state(untrack(() => data.layouts));

	$effect(() => {
		const value = encodeURIComponent(JSON.stringify(layouts));

		document.cookie = `layouts=${value}; path=/; max-age=31536000; samesite=lax`;
	});
	```

	In `+layout.server.ts`, fall back to your `defaultLayouts`, one per mode, for a missing or broken
	cookie:

	```ts
	export const load = ({ cookies }) => {
		let stored;

		try {
			stored = JSON.parse(cookies.get('layouts') ?? '{}');
		} catch {
			stored = {};
		}

		return { layouts: { ...defaultLayouts, ...stored } };
	};
	```

	Root ignores docks the definition does not allow, so a stored layout that names a removed region is
	harmless.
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
