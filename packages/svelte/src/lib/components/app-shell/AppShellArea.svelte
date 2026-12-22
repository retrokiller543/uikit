<!--
	@component
	One area of a region of an app shell from `defineAppShell`, rendered where it is written inside its
	Region's content. See `defineAppShell`.
-->
<script lang="ts">
	import { getContext, onDestroy, untrack, type Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import type { AppShellBinding, AppShellModel } from './app-shell-model.svelte.js';
	import { AppShellError } from './errors.js';
	import type {
		AppShellAreaCustomContext,
		AppShellAreaElement,
		AppShellAreaPresentation
	} from './types.js';

	type Props = Omit<HTMLAttributes<HTMLElement>, 'children' | 'id' | 'hidden'> & {
		__shell: AppShellBinding;
		region: string;
		id: string;
		children: Snippet;
		as?: AppShellAreaElement;
		scroll?: boolean;
		presentation?: AppShellAreaPresentation | Record<string, AppShellAreaPresentation | undefined>;
		custom?: Snippet<[AppShellAreaCustomContext]>;
	};

	let {
		__shell,
		region,
		id,
		children,
		as = 'div',
		scroll = false,
		presentation = 'inline',
		custom,
		...rest
	}: Props = $props();

	const shell = untrack(() => __shell);
	const regionId = untrack(() => region);
	const areaId = untrack(() => id);
	const model = getContext<AppShellModel | undefined>(shell.root)!;
	const parent = getContext<string | undefined>(shell.region);

	if (!model || parent !== regionId) {
		throw new AppShellError(
			'outside-region',
			`AppShell: Area "${areaId}" must be inside the Region "${regionId}".`
		);
	}
	if (!shell.definition.regions[regionId]?.areas?.includes(areaId)) {
		throw new AppShellError(
			'undeclared-area',
			`AppShell: region "${regionId}" declares no area "${areaId}".`
		);
	}

	onDestroy(model.registerArea(regionId, areaId));

	const shown = $derived(
		(typeof presentation === 'string' ? presentation : presentation[model.mode]) ?? 'inline'
	);
	const openable = shell.definition.regions[regionId].openable;
	const set = (open: boolean) => openable && model.setOpen(regionId, open, 'controller');
</script>

{#snippet content()}
	<svelte:element
		this={as}
		{...rest}
		id={model.areaElementId(regionId, areaId)}
		hidden={shown === 'hidden'}
		data-ui-app-shell-area
		data-region={regionId}
		data-area={areaId}
		data-presentation={shown}
		data-scroll={scroll ? '' : undefined}
	>
		{@render children()}
	</svelte:element>
{/snippet}

{#if shown === 'custom' && custom}
	{@render custom({
		content,
		region: regionId,
		area: areaId,
		mode: model.mode,
		open: model.isOpen(regionId),
		openRegion: () => set(true),
		closeRegion: () => set(false),
		toggle: () => set(!model.isOpen(regionId))
	})}
{:else}
	{@render content()}
{/if}
