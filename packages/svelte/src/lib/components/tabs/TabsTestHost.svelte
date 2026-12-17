<script lang="ts">
	import { untrack } from 'svelte';
	import Tabs from './Tabs.svelte';
	import type { TabsCloseEvent, TabsReorderEvent, TabsReorderOptions } from './edit-types.js';
	import type {
		TabsActivation,
		TabsChangeEvent,
		TabsItemState,
		TabsOrientation,
		TabsPanelMount,
		TabsPlacement,
		TabsSizing
	} from './types.js';

	type Item = {
		id: string;
		label: string;
		disabled?: boolean;
		closable?: boolean;
		closeLabel?: string;
		detail: string;
	};

	type Props = {
		/** Bind the value instead of using `defaultValue`. */
		bound?: boolean;
		initialValue?: string;
		defaultValue?: string;
		initialItems?: Item[];
		/** Disables this item on top of the items, as the source may at any time. */
		disabledId?: string;
		activation?: TabsActivation;
		orientation?: TabsOrientation;
		placement?: TabsPlacement;
		panelMount?: TabsPanelMount;
		tabSizing?: TabsSizing;
		variant?: 'line' | 'pill';
		size?: 'small' | 'medium' | 'large';
		indicator?: boolean;
		withActions?: boolean;
		withLabel?: boolean;
		dir?: 'ltr' | 'rtl';
		/** Makes every enabled item closable. */
		closable?: boolean;
		/** Cancels every close, as a confirmation would. */
		cancelClose?: boolean;
		reorderable?: true | TabsReorderOptions;
		/** Milliseconds the source takes to apply a move. */
		reorderDelay?: number;
		/** Holds every move until this promise settles. */
		reorderGate?: Promise<unknown>;
		/** Rejects every move. */
		rejectReorder?: boolean;
		/** Resolves every move without applying it. */
		ignoreReorder?: boolean;
		onchange?: (event: TabsChangeEvent<Item>) => void;
		onclose?: (event: TabsCloseEvent<Item>) => void;
		onreorder?: (event: TabsReorderEvent<Item>) => void;
		onreordererror?: (error: unknown, event: TabsReorderEvent<Item>) => void;
	};

	const createItems = (): Item[] => [
		{ id: 'overview', label: 'Overview', detail: 'Overview panel' },
		{ id: 'disabled', label: 'Disabled', disabled: true, detail: 'Disabled panel' },
		{ id: 'activity', label: 'Activity', detail: 'Activity panel' },
		{ id: 'settings', label: 'Settings', detail: 'Settings panel' }
	];

	let {
		bound = true,
		initialValue,
		defaultValue,
		initialItems = createItems(),
		disabledId,
		indicator = true,
		withActions = false,
		withLabel = false,
		dir = 'ltr',
		closable = false,
		cancelClose = false,
		reorderable,
		reorderDelay = 0,
		reorderGate,
		rejectReorder = false,
		ignoreReorder = false,
		onclose,
		onreorder,
		onreordererror,
		...rest
	}: Props = $props();
	let value = $state<string | undefined>(untrack(() => initialValue));
	let items = $state.raw<Item[]>(
		untrack(() => initialItems.map((item) => ({ ...item, closable: closable && !item.disabled })))
	);
	let pending = $state(false);

	function handleClose(event: TabsCloseEvent<Item>) {
		onclose?.(event);

		if (cancelClose) event.preventDefault();
		else items = items.filter((item) => item.id !== event.value);
	}

	async function handleReorder(event: TabsReorderEvent<Item>) {
		onreorder?.(event);
		pending = true;

		try {
			if (reorderDelay) await new Promise((resolve) => setTimeout(resolve, reorderDelay));
			if (reorderGate) await reorderGate;
			if (rejectReorder) throw new Error('Reorder failed');
			if (ignoreReorder) return;

			const next = items.filter((item) => item.id !== event.value);

			next.splice(event.toIndex, 0, event.item);
			items = next;
		} finally {
			pending = false;
		}
	}

	// The props are a union on `reorderable`, which a spread of either branch cannot satisfy.
	const editing = $derived({
		onclose: handleClose,
		...(reorderable ? { reorderable, onreorder: handleReorder, onreordererror } : {})
	} as object);
</script>

{#snippet panel(item: Item, state: TabsItemState)}
	<p data-testid="panel-{item.id}">{item.detail} {state.index + 1}/{state.count}</p>
{/snippet}

{#snippet label(item: Item, state: TabsItemState)}
	{item.label}<i aria-hidden="true">{state.selected ? '*' : ''}</i>
{/snippet}

{#snippet actions(state: { items: readonly Item[]; selectedItem: Item | undefined })}
	<button type="button" aria-describedby="tabs-count">Add view</button>
	<output id="tabs-count" data-testid="actions-state">
		{state.items.length}
		{state.selectedItem?.id}
	</output>
{/snippet}

<div {dir}>
	{#if bound}
		<Tabs
			{...rest}
			{...editing}
			items={disabledId
				? items.map((item) => (item.id === disabledId ? { ...item, disabled: true } : item))
				: items}
			{panel}
			{indicator}
			label={withLabel ? label : undefined}
			actions={withActions ? actions : undefined}
			listProps={{ 'aria-label': 'Sections', class: 'custom-list', 'data-testid': 'list' }}
			bind:value
			class="custom-tabs"
			data-testid="tabs"
		/>
	{:else}
		<Tabs
			{...rest}
			{...editing}
			{items}
			{panel}
			{indicator}
			label={withLabel ? label : undefined}
			actions={withActions ? actions : undefined}
			listProps={{ 'aria-label': 'Sections', class: 'custom-list', 'data-testid': 'list' }}
			{defaultValue}
			class="custom-tabs"
			data-testid="tabs"
		/>
	{/if}
</div>

<output data-testid="pending">{pending}</output>
<output data-testid="value">{value ?? 'none'}</output>
<button type="button" onclick={() => (items = createItems())}>Load tabs</button>
<button type="button" onclick={() => (items = items.filter((item) => item.id !== value))}>
	Remove selected
</button>
<button type="button" onclick={() => (value = 'disabled')}>Select disabled</button>
<button
	type="button"
	onclick={() => (items = items.map((item) => ({ ...item, label: `${item.label} long label` })))}
>
	Lengthen labels
</button>
