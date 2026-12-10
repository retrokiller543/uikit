<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import Tag from './Tag.svelte';
	import type { TagVariant } from './types.js';

	type Props = {
		variant?: TagVariant;
		removable?: boolean;
		onremove?: (event: MouseEvent) => void;
		onclick?: (event: MouseEvent) => void;
		onattach?: (element: HTMLSpanElement) => void;
	};

	let { variant, removable = false, onremove = () => {}, onclick, onattach }: Props = $props();

	const capture: Attachment<HTMLSpanElement> = (element) => {
		element.dataset.attached = '';
		onattach?.(element);
	};
</script>

{#if removable}
	<Tag
		id="category"
		title="Transaction category"
		class="custom-tag"
		data-testid="root"
		{variant}
		{onclick}
		{onremove}
		removeLabel="Remove Groceries"
		{@attach capture}
	>
		<strong>Groceries</strong>
	</Tag>
{:else}
	<Tag
		id="category"
		title="Transaction category"
		class="custom-tag"
		data-testid="root"
		{variant}
		{onclick}
		{@attach capture}
	>
		<strong>Groceries</strong>
	</Tag>
{/if}
