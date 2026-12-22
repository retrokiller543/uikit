<!-- Internal: renders one registered region where Root places it. -->
<script lang="ts">
	import { setContext, untrack } from 'svelte';
	import type { AppShellBinding, AppShellModel, Placement } from './app-shell-model.svelte.js';
	import { elementSizes } from './length.js';
	import type { AppShellEdge, AppShellRegionState } from './types.js';

	type Props = { model: AppShellModel; binding: AppShellBinding; placement: Placement };

	let { model, binding, placement }: Props = $props();

	const OPPOSITE = { top: 'bottom', bottom: 'top', start: 'end', end: 'start' } as const;

	untrack(() => setContext(binding.region, placement.region));

	// Root keeps a region's placement until its next update, so a Region that just left has no props.
	const id = untrack(() => placement.region);
	const {
		id: _id,
		as = 'div',
		scroll = false,
		visible: _visible,
		top,
		bottom,
		start,
		end,
		children,
		custom,
		customLayout: _customLayout,
		...attributes
	} = $derived(model.region(id) ?? { id });

	const snippets = $derived({ top, bottom, start, end });
	const edge = $derived(placement.edge);
	const orientation = $derived(
		edge === 'top' || edge === 'bottom' ? 'horizontal' : edge ? 'vertical' : undefined
	);
	const state = $derived(
		(edge
			? {
					edge,
					orientation,
					presentation: placement.presentation,
					mode: model.mode,
					open: placement.open
				}
			: { mode: model.mode }) as AppShellRegionState
	);
	const content = $derived(
		children ?? (edge && (snippets[edge] ?? snippets[OPPOSITE[edge as AppShellEdge]]))
	);
	// A string after the consumer's `style`, since a `style:` directive would drop theirs when unset.
	const overlaySize = $derived.by(() => {
		if (!placement.overlay || !placement.size) return '';

		const axis = orientation === 'vertical' ? 'inline-size' : 'block-size';
		const { size, min, max } = elementSizes(placement.size);

		return Object.entries({ [axis]: size, [`min-${axis}`]: min, [`max-${axis}`]: max })
			.filter(([, value]) => value)
			.map(([property, value]) => `${property}: ${value}`)
			.join('; ');
	});
	const controls = {
		get open() {
			return model.isOpen(id);
		},
		openRegion: () =>
			model.definition.regions[id].openable && model.setOpen(id, true, 'controller'),
		closeRegion: () =>
			model.definition.regions[id].openable && model.setOpen(id, false, 'controller'),
		toggle: () =>
			model.definition.regions[id].openable && model.setOpen(id, !model.isOpen(id), 'controller')
	};
</script>

{#snippet rendered()}
	{@render content?.(state)}
{/snippet}

<svelte:element
	this={as}
	{...attributes}
	id={model.regionElementId(id)}
	hidden={!placement.shown}
	style:grid-area={placement.area}
	style={[attributes.style, overlaySize].filter(Boolean).join('; ') || undefined}
	data-ui-app-shell-region
	data-region={id}
	data-main={edge ? undefined : ''}
	data-edge={edge}
	data-orientation={orientation}
	data-presentation={placement.presentation}
	data-open={model.definition.regions[id].openable && placement.open ? '' : undefined}
	data-overlay={placement.overlay ? '' : undefined}
	data-scroll={scroll ? '' : undefined}
>
	{#if placement.presentation === 'custom' && custom}
		{@render custom({
			...controls,
			open: controls.open,
			content: rendered,
			region: id,
			mode: model.mode,
			layout: placement.overlay ? 'overlay' : 'inline'
		})}
	{:else}
		{@render rendered()}
	{/if}
</svelte:element>
