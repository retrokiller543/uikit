<script lang="ts">
	import Toggle from './Toggle.svelte';
	import type { ToggleChange } from './types.js';

	type Props = {
		pressed?: boolean;
		defaultPressed?: boolean;
		disabled?: boolean;
		bound?: boolean;
		onpressedchange?: (change: ToggleChange) => void;
		onclick?: (event: MouseEvent) => void;
	};

	let { pressed = $bindable(false), defaultPressed, bound = false, ...rest }: Props = $props();
</script>

{#if bound}
	<Toggle bind:pressed {...rest} class="custom-toggle" aria-label="Pin">
		{#snippet children(state)}{state.pressed ? 'Pinned' : 'Pin'}{/snippet}
	</Toggle>
	<output data-testid="bound">{pressed}</output>
{:else}
	<Toggle {defaultPressed} {...rest} class="custom-toggle" aria-label="Pin">
		{#snippet children(state)}{state.pressed ? 'Pinned' : 'Pin'}{/snippet}
	</Toggle>
{/if}
