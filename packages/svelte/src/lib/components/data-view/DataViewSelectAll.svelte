<!-- @component Internal: the select-all checkbox of a DataView, outside its list. -->
<script lang="ts">
	import { ignoreWrite, pageSelectionHandler } from '../../collection/selection-input.js';
	import type { CollectionSelection } from '../../collection/types.js';
	import Checkbox from '../checkbox/Checkbox.svelte';

	type Props = {
		selection: CollectionSelection<any>;
		label: string;
		disabled: boolean;
	};

	let { selection, label, disabled }: Props = $props();
</script>

<div data-ui-data-view-select-all>
	<Checkbox
		aria-label={label}
		{disabled}
		bind:checked={() => selection.pageState === 'all', ignoreWrite}
		bind:indeterminate={() => selection.pageState === 'some', ignoreWrite}
		onchange={pageSelectionHandler(selection)}
	/>
</div>
