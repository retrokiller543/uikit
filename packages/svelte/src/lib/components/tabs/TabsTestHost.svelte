<script lang="ts">
	import { untrack } from 'svelte';
	import Tabs from './Tabs.svelte';
	import type {
		TabsActivation,
		TabsChangeEvent,
		TabsItemState,
		TabsOrientation,
		TabsPanelMount,
		TabsPlacement,
		TabsSizing
	} from './types.js';

	type Item = { id: string; label: string; disabled?: boolean; detail: string };

	type Props = {
		/** Bind the value instead of using `defaultValue`. */
		bound?: boolean;
		initialValue?: string;
		defaultValue?: string;
		initialItems?: Item[];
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
		onchange?: (event: TabsChangeEvent<Item>) => void;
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
		indicator = true,
		withActions = false,
		withLabel = false,
		dir = 'ltr',
		...rest
	}: Props = $props();
	let value = $state<string | undefined>(untrack(() => initialValue));
	let items = $state.raw<Item[]>(untrack(() => initialItems));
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
			{items}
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
