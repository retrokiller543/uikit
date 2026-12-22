<!--
	Internal: renders one registered region where Root places it, or in its dialog when it is a
	drawer. Root keeps a region's placement until its next update, so a Region that just left has no
	props here.
-->
<script lang="ts">
	import { setContext, untrack } from 'svelte';
	import DialogBase from '../dialog/DialogBase.svelte';
	import type { DialogOpenChangeEvent } from '../dialog/types.js';
	import type { AppShellBinding, AppShellModel, Placement } from './app-shell-model.svelte.js';
	import { AppShellError } from './errors.js';
	import { OPPOSITE } from './layout.js';
	import { elementSizes } from './length.js';
	import { closeOnNavigation } from './navigation.js';
	import type { AppShellEdge, AppShellRegionState } from './types.js';

	type Props = { model: AppShellModel; binding: AppShellBinding; placement: Placement };

	let { model, binding, placement }: Props = $props();

	const id = untrack(() => placement.region);
	const {
		id: _id,
		as = 'div',
		scroll = false,
		visible,
		top,
		bottom,
		start,
		end,
		children,
		custom,
		customLayout: _customLayout,
		label,
		closeOnNavigate = true,
		...attributes
	} = $derived(model.region(id) ?? { id });

	const snippets = $derived({ top, bottom, start, end });
	const edge = $derived(placement.edge);
	const orientation = $derived(
		edge === 'top' || edge === 'bottom' ? 'horizontal' : edge ? 'vertical' : undefined
	);
	const drawer = $derived(placement.presentation === 'drawer');
	const regionState = $derived(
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
	const floatingSize = $derived.by(() => {
		if (!(placement.overlay || drawer) || !placement.size) return '';

		const axis = orientation === 'vertical' ? 'inline-size' : 'block-size';
		const { size, min, max } = elementSizes(placement.size);

		return Object.entries({ [axis]: size, [`min-${axis}`]: min, [`max-${axis}`]: max })
			.filter(([, value]) => value)
			.map(([property, value]) => `${property}: ${value}`)
			.join('; ');
	});
	const drawerLabel = $derived.by(() => {
		if (drawer && !label) {
			throw new AppShellError(
				'missing-label',
				`AppShell: region "${id}" is a drawer and needs a label.`
			);
		}

		return label;
	});
	const controls = untrack(() => model.openControls(id, 'controller'));
	let element = $state<HTMLElement>();

	/** Escape, an outside click or the browser closed the dialog; the shell's own closes are known. */
	function closedByDialog({ open, source }: DialogOpenChangeEvent): void {
		if (!open && (source === 'escape' || source === 'outside' || source === 'native')) {
			model.setOpen(id, false, source);
		}
	}

	untrack(() => setContext(binding.region, id));

	$effect(() => {
		if (drawer && placement.open && closeOnNavigate && element) {
			return closeOnNavigation(element, () => model.setOpen(id, false, 'navigation'));
		}
	});
</script>

{#snippet rendered()}
	{@render content?.(regionState)}
{/snippet}

{#snippet region()}
	<svelte:element
		this={as}
		{...attributes}
		bind:this={element}
		id={model.regionElementId(id)}
		hidden={!placement.shown && !drawer}
		style:grid-area={placement.area}
		style={[attributes.style, placement.overlay && floatingSize].filter(Boolean).join('; ') ||
			undefined}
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
{/snippet}

{#if drawer}
	<DialogBase
		kind="app-shell-drawer"
		id={model.drawerElementId(id)}
		label={drawerLabel}
		open={placement.open && visible !== false}
		closeOnOutside
		returnFocusTo={model.opener(id)}
		onopenchange={closedByDialog}
		style={floatingSize || undefined}
		data-region={id}
		data-edge={edge}
		data-orientation={orientation}
		body={region}
	/>
{:else}
	{@render region()}
{/if}
