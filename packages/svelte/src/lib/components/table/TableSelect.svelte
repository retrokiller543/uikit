<!-- @component Internal: the cell of a Table row with its selection checkbox. -->
<script lang="ts">
	import { rowSelectionHandlers, ignoreWrite } from '../../collection/selection-input.js';
	import type { CollectionKey } from '@tosic/uikit-core/collection';
	import type { CollectionSelection } from '../../collection/types.js';
	import Checkbox from '../checkbox/Checkbox.svelte';

	type Props = {
		selection: CollectionSelection<any>;
		rowKey: CollectionKey;
		label: string;
		disabled: boolean;
	};

	let { selection, rowKey, label, disabled }: Props = $props();
	// The handlers remember Shift between keydown and click, so one set serves the row's lifetime.
	const handlers = $derived(rowSelectionHandlers(selection, rowKey));
</script>

<td data-ui-table-cell data-ui-table-select>
	<Checkbox
		aria-label={label}
		{disabled}
		bind:checked={() => selection.has(rowKey), ignoreWrite}
		{...handlers}
	/>
</td>
