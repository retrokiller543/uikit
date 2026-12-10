<script lang="ts">
	import type { Snippet } from 'svelte';
	import { tooltip } from './tooltip.js';
	import type { TooltipPlacement } from './types.js';

	type Props = {
		content: string | Snippet;
		placement?: TooltipPlacement;
		openDelay?: number;
		closeDelay?: number;
		disabled?: boolean;
		describedBy?: string;
		/** Renders the trigger inside a modal dialog or an auto popover, opened on mount. */
		container?: 'dialog' | 'popover';
	};

	let {
		content,
		placement = 'top',
		openDelay = 0,
		closeDelay = 0,
		disabled = false,
		describedBy,
		container
	}: Props = $props();
</script>

{#snippet trigger()}
	<button
		aria-describedby={describedBy}
		{@attach tooltip({ content, placement, openDelay, closeDelay, disabled })}
	>
		Tooltip trigger
	</button>
{/snippet}

{#if container === 'dialog'}
	<dialog aria-label="Host dialog" {@attach (dialog) => dialog.showModal()}>
		{@render trigger()}
	</dialog>
{:else if container === 'popover'}
	<div
		role="dialog"
		aria-label="Host popover"
		popover="auto"
		style="margin: 120px"
		{@attach (popover) => popover.showPopover()}
	>
		{@render trigger()}
	</div>
{:else}
	{@render trigger()}
{/if}
