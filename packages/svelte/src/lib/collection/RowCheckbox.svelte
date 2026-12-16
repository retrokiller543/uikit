<!--
	@component
	Internal: the selection checkbox of one row or item. Its `form=""` gives it no form owner: a reset
	of a surrounding form would put the input back to its first state while the selection keeps its
	keys.
-->
<script lang="ts">
	import type { CollectionKey } from '@tosic/uikit-core/collection';
	import Checkbox from '../components/checkbox/Checkbox.svelte';
	import { ignoreWrite, rowSelectionHandlers } from './selection-input.js';
	import type { CollectionSelection } from './types.js';

	type Props = {
		selection: CollectionSelection<any>;
		itemKey: CollectionKey;
		label: string;
		disabled: boolean;
	};

	let { selection, itemKey, label, disabled }: Props = $props();
	// The handlers remember Shift between keydown and click, so one set must serve the row's lifetime.
	// The derived key keeps it when the parent reads the same key from a new object.
	const key = $derived(itemKey);
	const handlers = $derived(rowSelectionHandlers(selection, key));
</script>

<Checkbox
	form=""
	aria-label={label}
	{disabled}
	bind:checked={() => selection.has(key), ignoreWrite}
	{...handlers}
/>
