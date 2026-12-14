<!-- @component Internal: the part of a DataView item that holds its selection checkbox. -->
<script lang="ts">
	import type { CollectionKey } from '@tosic/uikit-core/collection';
	import type { Attachment } from 'svelte/attachments';
	import { ignoreWrite, rowSelectionHandlers } from '../../collection/selection-input.js';
	import type { CollectionSelection } from '../../collection/types.js';
	import Checkbox from '../checkbox/Checkbox.svelte';

	type Props = {
		selection: CollectionSelection<any>;
		itemKey: CollectionKey;
		label: string;
		disabled: boolean;
	};

	let { selection, itemKey, label, disabled }: Props = $props();
	// The handlers remember Shift between keydown and click, so one set serves the item's lifetime.
	const handlers = $derived(rowSelectionHandlers(selection, itemKey));

	/**
	 * A press anywhere in the part belongs to the checkbox: it never reaches the item, whose drag
	 * would otherwise start from the checkbox's padding. A native listener, because Svelte's
	 * delegated one would run after the item's.
	 */
	const keepPress: Attachment<HTMLElement> = (element) => {
		const stop = (event: Event) => event.stopPropagation();

		element.addEventListener('pointerdown', stop);

		return () => element.removeEventListener('pointerdown', stop);
	};
</script>

<div data-ui-data-view-select {@attach keepPress}>
	<Checkbox
		aria-label={label}
		{disabled}
		bind:checked={() => selection.has(itemKey), ignoreWrite}
		{...handlers}
	/>
</div>
