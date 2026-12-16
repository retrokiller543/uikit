<!--
	@component
	Internal: the select-all checkbox of the shown page. Like the row checkbox it has no form owner.
-->
<script lang="ts">
	import Checkbox from '../components/checkbox/Checkbox.svelte';
	import { ignoreWrite, pageSelectionHandler } from './selection-input.js';
	import type { CollectionSelection } from './types.js';

	type Props = {
		selection: CollectionSelection<any>;
		label: string;
		disabled: boolean;
	};

	let { selection, label, disabled }: Props = $props();
</script>

<Checkbox
	form=""
	aria-label={label}
	{disabled}
	bind:checked={() => selection.pageState === 'all', ignoreWrite}
	bind:indeterminate={() => selection.pageState === 'some', ignoreWrite}
	onchange={pageSelectionHandler(selection)}
/>
