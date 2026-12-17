<script lang="ts">
	import Toolbar from './Toolbar.svelte';
	import type { ToolbarItem, ToolbarOrientation, ToolbarSelectEvent } from './types.js';

	type Props = {
		items?: ToolbarItem[];
		orientation?: ToolbarOrientation;
		dir?: 'ltr' | 'rtl';
		withItem?: boolean;
		onselect?: (event: ToolbarSelectEvent) => void | Promise<void>;
		onselecterror?: (error: unknown, context: { id: string | number; item: ToolbarItem }) => void;
	};

	const defaults: ToolbarItem[] = [
		{ id: 'cut', label: 'Cut' },
		{ id: 'copy', label: 'Copy' },
		{ id: 'paste', label: 'Paste' }
	];

	let {
		items = defaults,
		orientation,
		dir = 'ltr',
		withItem = false,
		onselect,
		onselecterror
	}: Props = $props();
</script>

{#snippet item(entry: ToolbarItem, state: { index: number; count: number; active: boolean })}
	<em data-custom={entry.id} data-index={state.index} data-count={state.count}>
		{entry.label}{state.active ? ' (stop)' : ''}
	</em>
{/snippet}

<div {dir}>
	<button type="button">Before</button>
	<Toolbar
		{items}
		{orientation}
		{onselect}
		{onselecterror}
		item={withItem ? item : undefined}
		aria-label="Edit"
		class="custom"
		data-testid="toolbar"
	/>
	<button type="button">After</button>
</div>
