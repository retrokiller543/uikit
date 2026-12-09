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
	};

	let {
		content,
		placement = 'top',
		openDelay = 0,
		closeDelay = 0,
		disabled = false,
		describedBy
	}: Props = $props();
</script>

<button
	aria-describedby={describedBy}
	{@attach tooltip({ content, placement, openDelay, closeDelay, disabled })}
>
	Tooltip trigger
</button>
