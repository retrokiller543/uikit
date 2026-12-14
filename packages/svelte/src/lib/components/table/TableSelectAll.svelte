<!-- @component Internal: the header cell of a Table with the select-all checkbox. -->
<script lang="ts">
	import { pageSelectionHandler, ignoreWrite } from '../../collection/selection-input.js';
	import type { CollectionSelection } from '../../collection/types.js';
	import Checkbox from '../checkbox/Checkbox.svelte';

	type Props = {
		selection: CollectionSelection<any>;
		label: string;
		disabled: boolean;
	};

	let { selection, label, disabled }: Props = $props();
</script>

<th scope="col" data-ui-table-header data-ui-table-select-all>
	<Checkbox
		aria-label={label}
		{disabled}
		bind:checked={() => selection.pageState === 'all', ignoreWrite}
		bind:indeterminate={() => selection.pageState === 'some', ignoreWrite}
		onchange={pageSelectionHandler(selection)}
	/>
</th>
